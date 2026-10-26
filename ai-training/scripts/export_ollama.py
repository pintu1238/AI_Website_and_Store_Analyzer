#!/usr/bin/env python3
"""Phase 6 — export LoRA to merged/GGUF + Ollama under a NEW name only."""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import traceback
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

FORBIDDEN_PREFIXES = ("qwen3.5:9b",)
DEFAULT_NAME = "shopify-analyzer-qwen35-2b"


def _ensure_c_compiler() -> None:
    if shutil.which(os.environ.get("CC", "gcc")) or shutil.which("gcc") or shutil.which("cc"):
        return
    conda_gcc = Path.home() / "miniconda3/bin/x86_64-conda-linux-gnu-gcc"
    conda_gxx = Path.home() / "miniconda3/bin/x86_64-conda-linux-gnu-g++"
    if conda_gcc.exists():
        os.environ["CC"] = str(conda_gcc)
        if conda_gxx.exists():
            os.environ["CXX"] = str(conda_gxx)


def _prepare_env() -> None:
    cache = ROOT / ".cache" / "huggingface"
    cache.mkdir(parents=True, exist_ok=True)
    os.environ["HF_HOME"] = str(cache)
    os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
    os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
    _ensure_c_compiler()


def _to_win_path(path: Path) -> str:
    """Convert /mnt/c/... to C:\\... for Windows Ollama Modelfile FROM lines."""
    s = str(path.resolve())
    if s.startswith("/mnt/"):
        # /mnt/c/Users/... -> C:/Users/...
        drive = s[5]
        rest = s[6:]
        return f"{drive.upper()}:{rest}".replace("/", "\\")
    return s


def _run(cmd: list[str]) -> subprocess.CompletedProcess[str]:
    print("+", " ".join(cmd))
    return subprocess.run(cmd, text=True, capture_output=True)


def _ollama_bin() -> str | None:
    candidates = [
        shutil.which("ollama"),
        "/mnt/c/Users/pintu/AppData/Local/Programs/Ollama/ollama.exe",
        "/mnt/c/Program Files/Ollama/ollama.exe",
    ]
    for c in candidates:
        if c and Path(c).exists():
            return c
    return None


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--name", default=DEFAULT_NAME)
    parser.add_argument("--model", default="unsloth/Qwen3.5-2B")
    parser.add_argument("--adapter", default="outputs/adapters/qwen35_2b")
    parser.add_argument("--quant", default="q4_k_m", choices=["q4_k_m", "q8_0", "f16"])
    parser.add_argument("--skip-gguf", action="store_true")
    parser.add_argument("--skip-ollama-create", action="store_true")
    parser.add_argument("--max-seq-length", type=int, default=1024)
    args = parser.parse_args()

    if os.environ.get("APPROVE_EXPORT") != "1":
        print(
            "REFUSED: export gated.\n"
            f"  APPROVE_EXPORT=1 python scripts/export_ollama.py --name {DEFAULT_NAME}\n"
            "Never overwrite Ollama qwen3.5:9b."
        )
        return 2

    name = args.name.strip()
    if not name or any(name.lower().startswith(p) for p in FORBIDDEN_PREFIXES):
        print("REFUSED: forbidden Ollama name:", name)
        return 2

    adapter = (ROOT / args.adapter).resolve()
    if not adapter.exists():
        print("ERROR: missing adapter", adapter)
        return 1

    _prepare_env()
    export_root = ROOT / "outputs" / "exports" / name.replace(":", "_")
    gguf_dir = export_root / f"gguf_{args.quant}"
    merged_dir = export_root / "merged_16bit"
    export_root.mkdir(parents=True, exist_ok=True)
    gguf_dir.mkdir(parents=True, exist_ok=True)

    started = datetime.now(timezone.utc)
    report: dict = {
        "phase": 6,
        "started_at": started.isoformat(),
        "ollama_model_name": name,
        "base_model": args.model,
        "adapter": str(adapter.relative_to(ROOT)),
        "quant": args.quant,
        "eval_note": "Phase 5 heuristics did not show LoRA > base; export is experimental.",
        "localhost_only": True,
        "never_overwrite": "qwen3.5:9b",
    }

    from unsloth import FastLanguageModel

    # Load adapter folder via Unsloth so LoRA keys match the train-time architecture.
    print("Loading adapter via FastLanguageModel.from_pretrained(adapter_dir)")
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=str(adapter),
        max_seq_length=args.max_seq_length,
        load_in_4bit=False,
        load_in_16bit=True,
        full_finetuning=False,
    )
    report["load_mode"] = "FastLanguageModel.from_pretrained(adapter_dir)"

    # 1) Merged 16-bit snapshot (same base checkpoint family)
    print("Saving merged_16bit →", merged_dir)
    try:
        model.save_pretrained_merged(
            str(merged_dir),
            tokenizer,
            save_method="merged_16bit",
            maximum_memory_usage=0.45,
        )
        report["merged_16bit"] = str(merged_dir.relative_to(ROOT))
    except Exception as exc:  # noqa: BLE001
        print("merged helper failed, fallback merge_and_unload:", exc)
        merged = model.merge_and_unload()
        merged.save_pretrained(str(merged_dir))
        tokenizer.save_pretrained(str(merged_dir))
        model = merged
        report["merged_16bit"] = str(merged_dir.relative_to(ROOT))
        report["merged_fallback"] = str(exc)

    # 2) GGUF (needs ~/.unsloth/llama.cpp + gguf pip package)
    gguf_ok = False
    if not args.skip_gguf:
        print("Saving GGUF", args.quant, "→", gguf_dir)
        os.environ.setdefault("UV_LINK_MODE", "copy")
        try:
            model.save_pretrained_gguf(
                str(gguf_dir),
                tokenizer,
                quantization_method=args.quant,
            )
            gguf_ok = True
            report["gguf_dir"] = str(gguf_dir.relative_to(ROOT))
        except Exception as exc:  # noqa: BLE001
            report["gguf_error"] = f"{type(exc).__name__}: {exc}"
            print("GGUF export failed:", report["gguf_error"])
            print(traceback.format_exc())

    gguf_files = sorted(gguf_dir.rglob("*.gguf"), key=lambda p: p.stat().st_size, reverse=True)
    report["gguf_files"] = [str(p.relative_to(ROOT)) for p in gguf_files]

    # 3) Modelfile (Windows paths for host Ollama)
    modelfile_path = export_root / "Modelfile"
    auto_mf = list(gguf_dir.rglob("Modelfile"))
    if auto_mf:
        raw = auto_mf[0].read_text(encoding="utf-8", errors="ignore")
        # Rewrite absolute FROM paths to Windows if needed
        lines = []
        for line in raw.splitlines():
            if line.startswith("FROM ") and "/mnt/" in line:
                p = Path(line[5:].strip().strip('"'))
                lines.append(f"FROM {_to_win_path(p)}")
            else:
                lines.append(line)
        modelfile_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    elif gguf_files:
        main_gguf = gguf_files[0]
        system = (
            "You are the Shopify Store Analyzer assistant. Official scores come only from "
            "the deterministic 21-point conversion checklist (urgency, trust, pdp, cart). "
            "Never invent SEO, Lighthouse, or Core Web Vitals numbers. Never change the official score."
        )
        modelfile_path.write_text(
            "\n".join(
                [
                    f"FROM {_to_win_path(main_gguf)}",
                    f'SYSTEM """{system}"""',
                    "PARAMETER temperature 0.2",
                    "PARAMETER top_p 0.9",
                    "PARAMETER num_ctx 4096",
                    "",
                ]
            ),
            encoding="utf-8",
        )
    else:
        modelfile_path.write_text(
            f"# No GGUF produced. Merged weights at: {_to_win_path(merged_dir)}\n"
            f"# Target Ollama name (do not use qwen3.5:9b): {name}\n",
            encoding="utf-8",
        )
    report["modelfile"] = str(modelfile_path.relative_to(ROOT))

    # 4) ollama create (new name only)
    ollama = _ollama_bin()
    if args.skip_ollama_create:
        report["ollama_create"] = "skipped"
    elif not gguf_files:
        report["ollama_create"] = "skipped_no_gguf"
    elif not ollama:
        report["ollama_create"] = "ollama_binary_not_found"
    else:
        before = _run([ollama, "list"])
        report["ollama_list_before"] = (before.stdout or "")[-2000:]
        create = _run([ollama, "create", name, "-f", str(modelfile_path)])
        report["ollama_create"] = {
            "returncode": create.returncode,
            "stdout": (create.stdout or "")[-4000:],
            "stderr": (create.stderr or "")[-4000:],
        }
        after = _run([ollama, "list"])
        report["ollama_list_after"] = (after.stdout or "")[-2000:]
        # Confirm we did not create under forbidden name
        report["created_forbidden_name"] = False
        if create.returncode == 0:
            smoke = _run(
                [
                    ollama,
                    "run",
                    name,
                    "In one short sentence: refuse inventing a Lighthouse score.",
                ]
            )
            report["smoke"] = {
                "returncode": smoke.returncode,
                "stdout": (smoke.stdout or "")[-1500:],
                "stderr": (smoke.stderr or "")[-800:],
            }

    ended = datetime.now(timezone.utc)
    report["ended_at"] = ended.isoformat()
    report["duration_sec"] = (ended - started).total_seconds()
    report["status"] = "success" if (gguf_ok or report.get("merged_16bit")) else "failed"
    report["gguf_ok"] = gguf_ok

    (ROOT / "reports" / "export_report.json").write_text(
        json.dumps(report, indent=2), encoding="utf-8"
    )

    create_rc = None
    if isinstance(report.get("ollama_create"), dict):
        create_rc = report["ollama_create"].get("returncode")

    md = [
        "# Export Report — Phase 6",
        "",
        f"**Ollama name:** `{name}`",
        "**Never:** `qwen3.5:9b`",
        f"**Ended:** {ended.isoformat()}",
        f"**Status:** {report['status']} · GGUF ok={gguf_ok} · ollama create rc={create_rc}",
        "",
        report["eval_note"],
        "",
        "## Artifacts",
        "",
        f"- Adapter: `{args.adapter}`",
        f"- Merged 16-bit: `{report.get('merged_16bit')}`",
        f"- GGUF dir: `{report.get('gguf_dir', report.get('gguf_error'))}`",
        f"- Modelfile: `{report.get('modelfile')}`",
        "",
        "## Localhost start / stop",
        "",
        "```powershell",
        "# Ollama app / service should listen on http://localhost:11434 only",
        "ollama list",
        f"ollama run {name}",
        f"ollama stop {name}",
        "# Optional remove specialty model later:",
        f"# ollama rm {name}",
        "```",
        "",
        "Do not expose Ollama on public interfaces for this project.",
        "",
    ]
    if report.get("gguf_error"):
        md += ["## GGUF note", "", f"```\n{report['gguf_error']}\n```", ""]
    (ROOT / "reports" / "export_report.md").write_text("\n".join(md), encoding="utf-8")

    print("status=", report["status"], "gguf_ok=", gguf_ok, "ollama_create=", create_rc)
    print("wrote reports/export_report.md")
    return 0 if report["status"] != "failed" else 1


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception:
        (ROOT / "logs").mkdir(parents=True, exist_ok=True)
        (ROOT / "logs" / "last_export_error.json").write_text(
            json.dumps(
                {
                    "traceback": traceback.format_exc(),
                    "ended_at": datetime.now(timezone.utc).isoformat(),
                },
                indent=2,
            ),
            encoding="utf-8",
        )
        print(traceback.format_exc())
        raise SystemExit(1)
