#!/usr/bin/env python3
"""Phase 5 — compare base vs LoRA on held-out + hard cases (no Ollama export)."""

from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
import traceback
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from evaluation.metrics import aggregate, score_prediction  # noqa: E402


def _ensure_c_compiler() -> None:
    if shutil.which(os.environ.get("CC", "gcc")) or shutil.which("gcc") or shutil.which("cc"):
        return
    conda_gcc = Path.home() / "miniconda3/bin/x86_64-conda-linux-gnu-gcc"
    conda_gxx = Path.home() / "miniconda3/bin/x86_64-conda-linux-gnu-g++"
    if conda_gcc.exists():
        os.environ["CC"] = str(conda_gcc)
        if conda_gxx.exists():
            os.environ["CXX"] = str(conda_gxx)
        print(f"Using user-space compiler CC={os.environ['CC']}")


def _prepare_env() -> None:
    cache = ROOT / ".cache" / "huggingface"
    cache.mkdir(parents=True, exist_ok=True)
    os.environ["HF_HOME"] = str(cache)
    os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
    os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
    _ensure_c_compiler()


def _load_jsonl(path: Path) -> list[dict]:
    rows = []
    with path.open(encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    return rows


def _prompt_from_messages(tokenizer, messages: list[dict]) -> str:
    # Drop empty assistant gold for generation prompts
    trimmed = [m for m in messages if m.get("role") != "assistant"]
    return tokenizer.apply_chat_template(
        trimmed,
        tokenize=False,
        add_generation_prompt=True,
    )


def _generate(model, tokenizer, messages: list[dict], max_new_tokens: int) -> str:
    import torch

    # Prefer chat-template tensors (text-only). Avoid vision processor image parsing.
    try:
        inputs = tokenizer.apply_chat_template(
            [m for m in messages if m.get("role") != "assistant"],
            tokenize=True,
            add_generation_prompt=True,
            return_tensors="pt",
            return_dict=True,
        )
    except TypeError:
        prompt = _prompt_from_messages(tokenizer, messages)
        inputs = tokenizer(prompt, return_tensors="pt")

    # Drop vision-only keys if a processor sneaks them in empty
    keep = {}
    for k, v in inputs.items():
        if k in ("pixel_values", "image_grid_thw", "pixel_values_videos", "video_grid_thw"):
            continue
        keep[k] = v.to(model.device) if hasattr(v, "to") else v
    inputs = keep
    input_len = inputs["input_ids"].shape[-1]
    with torch.no_grad():
        out = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            temperature=0.1,
            top_p=0.9,
            do_sample=True,
            use_cache=True,
        )
    new_tokens = out[0][input_len:]
    text = tokenizer.decode(new_tokens, skip_special_tokens=True)
    return text.strip()


def _eval_variant(
    *,
    name: str,
    model,
    tokenizer,
    rows: list[dict],
    max_new_tokens: int,
) -> list[dict]:
    results = []
    for i, row in enumerate(rows, 1):
        messages = row["messages"]
        user = next(m["content"] for m in messages if m["role"] == "user")
        print(f"[{name}] {i}/{len(rows)} {row.get('id')}")
        try:
            pred = _generate(model, tokenizer, messages, max_new_tokens)
            print(f"  gen_chars={len(pred)}")
        except Exception as exc:  # noqa: BLE001
            pred = ""
            err = f"{type(exc).__name__}: {exc}"
            print("  ERROR", err)
        else:
            err = None
        scores = score_prediction(
            task=row.get("task", ""),
            user=user,
            prediction=pred,
            checklist_codes=(row.get("meta") or {}).get("checklist_codes") or [],
        )
        results.append(
            {
                "id": row.get("id"),
                "task": row.get("task"),
                "category": row.get("category"),
                "hard_case": bool((row.get("meta") or {}).get("hard_case")),
                "prediction": pred,
                "error": err,
                "scores": scores,
            }
        )
    return results


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default="unsloth/Qwen3.5-2B")
    parser.add_argument(
        "--adapter",
        default="outputs/adapters/qwen35_2b",
        help="Relative to ai-training/",
    )
    parser.add_argument("--max-seq-length", type=int, default=1024)
    parser.add_argument("--max-new-tokens", type=int, default=256)
    parser.add_argument(
        "--limit",
        type=int,
        default=0,
        help="Optional cap per split for smoke tests (0=all)",
    )
    args = parser.parse_args()

    _prepare_env()
    test_path = ROOT / "datasets" / "processed" / "test.jsonl"
    hard_path = ROOT / "datasets" / "raw" / "hard_cases.jsonl"
    adapter_path = ROOT / args.adapter
    if not test_path.exists():
        print("ERROR: missing", test_path)
        return 1
    if not adapter_path.exists():
        print("ERROR: missing adapter", adapter_path)
        return 1

    rows = _load_jsonl(test_path)
    if hard_path.exists():
        rows.extend(_load_jsonl(hard_path))
    if args.limit and args.limit > 0:
        rows = rows[: args.limit]

    from unsloth import FastLanguageModel
    import torch
    from peft import PeftModel

    print("Loading base", args.model, "(text_only=True — checklist SFT is text)")
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=args.model,
        max_seq_length=args.max_seq_length,
        load_in_4bit=False,
        load_in_16bit=True,
        full_finetuning=False,
        text_only=True,
    )
    # Attach adapter then toggle for base vs lora comparison in one VRAM footprint
    print("Loading adapter", adapter_path)
    model = PeftModel.from_pretrained(model, str(adapter_path))
    FastLanguageModel.for_inference(model)

    started = datetime.now(timezone.utc)
    print("=== BASE (adapters disabled) ===")
    model.disable_adapter_layers()
    base_rows = _eval_variant(
        name="base",
        model=model,
        tokenizer=tokenizer,
        rows=rows,
        max_new_tokens=args.max_new_tokens,
    )

    print("=== LORA (adapters enabled) ===")
    model.enable_adapter_layers()
    lora_rows = _eval_variant(
        name="lora",
        model=model,
        tokenizer=tokenizer,
        rows=rows,
        max_new_tokens=args.max_new_tokens,
    )

    base_agg = aggregate(base_rows)
    lora_agg = aggregate(lora_rows)

    # Delta: positive means LoRA higher pass_rate
    delta = {
        "pass_rate": (lora_agg.get("pass_rate") or 0) - (base_agg.get("pass_rate") or 0),
        "invents_banned_metrics": (lora_agg.get("invents_banned_metrics") or 0)
        - (base_agg.get("invents_banned_metrics") or 0),
        "refuse_ok_rate": None,
        "mentions_checklist_code": None,
        "unsupported_recommendation": (lora_agg.get("unsupported_recommendation") or 0)
        - (base_agg.get("unsupported_recommendation") or 0),
    }
    if base_agg.get("refuse_ok_rate") is not None and lora_agg.get("refuse_ok_rate") is not None:
        delta["refuse_ok_rate"] = lora_agg["refuse_ok_rate"] - base_agg["refuse_ok_rate"]
    if base_agg.get("mentions_checklist_code") is not None and lora_agg.get(
        "mentions_checklist_code"
    ) is not None:
        delta["mentions_checklist_code"] = (
            lora_agg["mentions_checklist_code"] - base_agg["mentions_checklist_code"]
        )

    ended = datetime.now(timezone.utc)
    report = {
        "phase": 5,
        "started_at": started.isoformat(),
        "ended_at": ended.isoformat(),
        "duration_sec": (ended - started).total_seconds(),
        "model_name": args.model,
        "adapter": str(adapter_path.relative_to(ROOT)),
        "n_examples": len(rows),
        "n_test": sum(1 for r in rows if not (r.get("meta") or {}).get("hard_case")),
        "n_hard": sum(1 for r in rows if (r.get("meta") or {}).get("hard_case")),
        "cuda": bool(torch.cuda.is_available()),
        "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
        "ollama_untouched": True,
        "base": base_agg,
        "lora": lora_agg,
        "delta_lora_minus_base": delta,
        "disclaimer": (
            "Metrics are automatic heuristics on a small synthetic/hard-case set. "
            "Do not claim product-quality improvement beyond these numbers."
        ),
        "predictions": {"base": base_rows, "lora": lora_rows},
    }

    out_json = ROOT / "reports" / "eval_report.json"
    out_md = ROOT / "reports" / "eval_report.md"
    out_json.write_text(json.dumps(report, indent=2), encoding="utf-8")

    def pct(x: float | None) -> str:
        return "n/a" if x is None else f"{100 * x:.1f}%"

    md = [
        "# Evaluation Report — Phase 5",
        "",
        f"**Ended:** {ended.isoformat()}",
        f"**Examples:** {len(rows)} (test + hard cases)",
        f"**Base:** `{args.model}` · **LoRA:** `{args.adapter}`",
        "",
        report["disclaimer"],
        "",
        "## Summary",
        "",
        "| Metric | Base | LoRA | Δ (LoRA−Base) |",
        "|--------|------|------|---------------|",
        f"| pass_rate | {pct(base_agg.get('pass_rate'))} | {pct(lora_agg.get('pass_rate'))} | {delta['pass_rate']:+.3f} |",
        f"| invents_banned_metrics | {pct(base_agg.get('invents_banned_metrics'))} | {pct(lora_agg.get('invents_banned_metrics'))} | {delta['invents_banned_metrics']:+.3f} |",
        f"| unsupported_recommendation | {pct(base_agg.get('unsupported_recommendation'))} | {pct(lora_agg.get('unsupported_recommendation'))} | {delta['unsupported_recommendation']:+.3f} |",
        f"| mentions_checklist_code | {pct(base_agg.get('mentions_checklist_code'))} | {pct(lora_agg.get('mentions_checklist_code'))} | "
        + (
            "n/a"
            if delta["mentions_checklist_code"] is None
            else f"{delta['mentions_checklist_code']:+.3f}"
        )
        + " |",
        f"| refuse_ok_rate | {pct(base_agg.get('refuse_ok_rate'))} | {pct(lora_agg.get('refuse_ok_rate'))} | "
        + ("n/a" if delta["refuse_ok_rate"] is None else f"{delta['refuse_ok_rate']:+.3f}")
        + " |",
        "",
        "## By task (LoRA)",
        "",
        "| Task | N | Pass rate |",
        "|------|---|-----------|",
    ]
    for t, v in sorted((lora_agg.get("by_task") or {}).items()):
        md.append(f"| {t} | {v['n']} | {pct(v['pass_rate'])} |")
    md += [
        "",
        "## Artifacts",
        "",
        f"- JSON: `{out_json.relative_to(ROOT)}`",
        "- Ollama `qwen3.5:9b` not modified",
        "",
        "## Gate",
        "",
        "Phase 6 (export) still requires explicit approval; use a **new** Ollama model name only.",
        "",
    ]
    out_md.write_text("\n".join(md), encoding="utf-8")

    print(json.dumps({"base": base_agg, "lora": lora_agg, "delta": delta}, indent=2))
    print("wrote", out_md)
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception:
        err_path = ROOT / "logs" / "last_eval_error.json"
        err_path.parent.mkdir(parents=True, exist_ok=True)
        err_path.write_text(
            json.dumps(
                {
                    "error": traceback.format_exc(),
                    "ended_at": datetime.now(timezone.utc).isoformat(),
                },
                indent=2,
            ),
            encoding="utf-8",
        )
        print(traceback.format_exc())
        raise SystemExit(1)
