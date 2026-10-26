#!/usr/bin/env python3
"""Phase 4 — Unsloth BF16 LoRA SFT on Shopify checklist dataset."""

from __future__ import annotations

import argparse
import json
import os
import sys
import traceback
from datetime import datetime, timezone
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]


def _refuse() -> int:
    print(
        "REFUSED: training is gated.\n"
        "Phase 3 dataset is ready.\n"
        "When ready:\n"
        "  APPROVE_TRAINING=1 python scripts/train.py --config configs/qwen_2b_config.yaml\n"
        "Never overwrite Ollama qwen3.5:9b."
    )
    return 2


def _load_config(path: Path) -> dict:
    with path.open(encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def _package_versions() -> dict[str, str]:
    versions: dict[str, str] = {"python": sys.version.split()[0]}
    for name in (
        "torch",
        "transformers",
        "unsloth",
        "peft",
        "trl",
        "datasets",
        "accelerate",
    ):
        try:
            mod = __import__(name)
            versions[name] = getattr(mod, "__version__", "ok")
        except Exception as exc:  # noqa: BLE001
            versions[name] = f"MISSING:{exc}"
    return versions


def _ensure_c_compiler() -> None:
    """Triton (Qwen3.5 gated-delta) needs a host C compiler."""
    import shutil
    from pathlib import Path as _Path

    if shutil.which(os.environ.get("CC", "gcc")) or shutil.which("gcc") or shutil.which("cc"):
        return
    conda_gcc = _Path.home() / "miniconda3/bin/x86_64-conda-linux-gnu-gcc"
    conda_gxx = _Path.home() / "miniconda3/bin/x86_64-conda-linux-gnu-g++"
    if conda_gcc.exists():
        os.environ["CC"] = str(conda_gcc)
        if conda_gxx.exists():
            os.environ["CXX"] = str(conda_gxx)
        print(f"Using user-space compiler CC={os.environ['CC']}")
        return
    print(
        "WARNING: no C compiler found. Triton may fail.\n"
        "Install: sudo apt install build-essential\n"
        "Or conda-forge gcc_linux-64 into ~/miniconda3"
    )


def _prepare_env() -> Path:
    cache_root = ROOT / ".cache" / "huggingface"
    cache_root.mkdir(parents=True, exist_ok=True)
    os.environ["HF_HOME"] = str(cache_root)
    os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
    os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
    _ensure_c_compiler()
    return cache_root


def _is_oom(exc: BaseException) -> bool:
    text = str(exc).lower()
    return "out of memory" in text or "cuda out of memory" in text


def run_training(config_path: Path) -> int:
    cfg = _load_config(config_path)
    model_name = cfg["model_name"]
    if any(x in model_name for x in ("9B", "4B", "27B", "35B")):
        print("REFUSED: 4B+ LoRA not allowed on this RTX 4060 setup.")
        return 2
    if cfg.get("load_in_4bit"):
        print("REFUSED: QLoRA/4-bit disabled for Qwen3.5 per Unsloth guide.")
        return 2

    cache_root = _prepare_env()
    train_path = ROOT / "datasets" / "processed" / "train.jsonl"
    val_path = ROOT / "datasets" / "processed" / "val.jsonl"
    manifest_path = ROOT / "datasets" / "processed" / "dataset_manifest.json"
    if not train_path.exists():
        print("ERROR: missing", train_path, "— run scripts/build_dataset.py first")
        return 1

    from unsloth import FastLanguageModel
    import torch
    from datasets import load_dataset
    from trl import SFTConfig, SFTTrainer

    lora = cfg["lora"]
    training = cfg["training"]
    max_seq_length = int(cfg["max_seq_length"])
    output_dir = ROOT / training["output_dir"]
    output_dir.mkdir(parents=True, exist_ok=True)
    adapter_dir = ROOT / "outputs" / "adapters" / output_dir.name
    adapter_dir.mkdir(parents=True, exist_ok=True)
    logs_dir = ROOT / "logs"
    logs_dir.mkdir(parents=True, exist_ok=True)

    started = datetime.now(timezone.utc)
    run_meta: dict = {
        "started_at": started.isoformat(),
        "config_path": str(config_path.relative_to(ROOT)),
        "model_name": model_name,
        "hf_home": str(cache_root),
        "dataset_manifest": json.loads(manifest_path.read_text(encoding="utf-8"))
        if manifest_path.exists()
        else None,
        "versions": _package_versions(),
        "cuda_available": bool(torch.cuda.is_available()),
        "gpu_name": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
        "ollama_untouched": True,
    }
    (logs_dir / "last_train_start.json").write_text(
        json.dumps(run_meta, indent=2), encoding="utf-8"
    )
    print(json.dumps(run_meta, indent=2))

    if not torch.cuda.is_available():
        print("ERROR: CUDA not available in this WSL env")
        return 1

    free, total = torch.cuda.mem_get_info()
    print(f"VRAM free_GB={free / 1024**3:.2f} total_GB={total / 1024**3:.2f}")

    data_files = {"train": str(train_path)}
    if val_path.exists() and val_path.stat().st_size > 0:
        data_files["validation"] = str(val_path)
    ds = load_dataset("json", data_files=data_files)
    keep = {"messages"}
    ds = ds.map(
        lambda row: {"messages": row["messages"]},
        remove_columns=[c for c in ds["train"].column_names if c not in keep],
    )

    print("Loading model", model_name)
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=model_name,
        max_seq_length=max_seq_length,
        load_in_4bit=False,
        load_in_16bit=True,
        full_finetuning=False,
    )
    model = FastLanguageModel.get_peft_model(
        model,
        r=int(lora["r"]),
        lora_alpha=int(lora["lora_alpha"]),
        lora_dropout=float(lora.get("lora_dropout", 0.0)),
        bias=lora.get("bias", "none"),
        target_modules=list(lora["target_modules"]),
        use_gradient_checkpointing=lora.get("use_gradient_checkpointing", "unsloth"),
        random_state=int(training.get("seed", 3407)),
        max_seq_length=max_seq_length,
    )

    sft_kwargs: dict = {
        "max_seq_length": max_seq_length,
        "max_length": max_seq_length,
        "per_device_train_batch_size": int(training["per_device_train_batch_size"]),
        "gradient_accumulation_steps": int(training["gradient_accumulation_steps"]),
        "warmup_steps": int(training["warmup_steps"]),
        "logging_steps": int(training["logging_steps"]),
        "output_dir": str(output_dir),
        "optim": training.get("optim", "adamw_8bit"),
        "seed": int(training.get("seed", 3407)),
        "dataset_num_proc": int(training.get("dataset_num_proc", 1)),
        "learning_rate": float(training["learning_rate"]),
        "fp16": not torch.cuda.is_bf16_supported(),
        "bf16": torch.cuda.is_bf16_supported(),
        "report_to": "none",
        "save_strategy": "steps",
        "save_steps": 50,
        "save_total_limit": 2,
    }
    if training.get("max_steps") is not None:
        sft_kwargs["max_steps"] = int(training["max_steps"])
    if training.get("num_train_epochs") is not None:
        sft_kwargs["num_train_epochs"] = float(training["num_train_epochs"])
    if "validation" in ds:
        sft_kwargs["eval_strategy"] = "steps"
        sft_kwargs["eval_steps"] = 50
        sft_kwargs["per_device_eval_batch_size"] = 1

    trainer = SFTTrainer(
        model=model,
        processing_class=tokenizer,
        train_dataset=ds["train"],
        eval_dataset=ds["validation"] if "validation" in ds else None,
        args=SFTConfig(**sft_kwargs),
    )

    print("Starting trainer.train() …")
    result = trainer.train()
    metrics = dict(result.metrics) if result is not None else {}

    print("Saving LoRA adapter to", adapter_dir)
    model.save_pretrained(str(adapter_dir))
    tokenizer.save_pretrained(str(adapter_dir))
    final_cp = output_dir / "final_adapter"
    model.save_pretrained(str(final_cp))
    tokenizer.save_pretrained(str(final_cp))

    ended = datetime.now(timezone.utc)
    run_meta.update(
        {
            "ended_at": ended.isoformat(),
            "duration_sec": (ended - started).total_seconds(),
            "metrics": metrics,
            "adapter_dir": str(adapter_dir.relative_to(ROOT)),
            "checkpoint_dir": str(output_dir.relative_to(ROOT)),
            "status": "success",
        }
    )
    (ROOT / "reports" / "train_report.json").write_text(
        json.dumps(run_meta, indent=2), encoding="utf-8"
    )
    (logs_dir / "last_train_result.json").write_text(
        json.dumps(run_meta, indent=2), encoding="utf-8"
    )
    print(json.dumps(run_meta, indent=2))
    print("OK training finished")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--config",
        default="configs/qwen_2b_config.yaml",
        help="Relative to ai-training/",
    )
    args = parser.parse_args()

    if os.environ.get("APPROVE_TRAINING") != "1":
        return _refuse()

    config_path = (ROOT / args.config).resolve()
    if not config_path.exists():
        print("ERROR: config not found", config_path)
        return 1

    try:
        return run_training(config_path)
    except Exception as exc:  # noqa: BLE001
        err = {
            "status": "error",
            "error": str(exc),
            "traceback": traceback.format_exc(),
            "ended_at": datetime.now(timezone.utc).isoformat(),
            "oom": _is_oom(exc),
        }
        (ROOT / "logs" / "last_train_error.json").write_text(
            json.dumps(err, indent=2), encoding="utf-8"
        )
        print(traceback.format_exc())
        if _is_oom(exc):
            print("OOM_DETECTED: try configs/qwen_08b_config.yaml")
            return 3
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
