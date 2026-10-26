#!/usr/bin/env python3
"""Download Qwen3.5 base weights into isolated HF cache (never touches Ollama)."""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

MODELS = {
    "2b": "unsloth/Qwen3.5-2B",
    "08b": "unsloth/Qwen3.5-0.8B",
    "0.8b": "unsloth/Qwen3.5-0.8B",
}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", choices=sorted(MODELS), default="2b")
    args = parser.parse_args()

    if os.environ.get("APPROVE_MODEL_DOWNLOAD") != "1":
        print(
            "REFUSED: model download gated.\n"
            "  APPROVE_MODEL_DOWNLOAD=1 python scripts/download_model.py --model 2b\n"
            "Never overwrite Ollama qwen3.5:9b."
        )
        return 2

    repo_id = MODELS[args.model]
    cache_root = ROOT / ".cache" / "huggingface"
    cache_root.mkdir(parents=True, exist_ok=True)
    os.environ["HF_HOME"] = str(cache_root)
    os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")

    from huggingface_hub import snapshot_download

    print(f"Downloading {repo_id} into HF_HOME={cache_root}")
    print("NOTE: This does not modify Ollama or qwen3.5:9b.")
    local_dir = snapshot_download(
        repo_id=repo_id,
        cache_dir=str(cache_root / "hub"),
    )
    report = {
        "downloaded_at": datetime.now(timezone.utc).isoformat(),
        "repo_id": repo_id,
        "local_dir": local_dir,
        "hf_home": str(cache_root),
        "ollama_untouched": True,
    }
    out = ROOT / "reports" / "model_download.json"
    out.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    print("OK wrote", out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
