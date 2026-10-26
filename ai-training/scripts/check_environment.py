#!/usr/bin/env python3
"""Phase 2 — print training environment facts (no downloads, no training)."""

from __future__ import annotations

import os
import platform
import shutil
import sys
from pathlib import Path


def main() -> int:
    print("=== AI training environment ===")
    print(f"python: {sys.version}")
    print(f"executable: {sys.executable}")
    print(f"platform: {platform.platform()}")
    print(f"cwd: {Path.cwd()}")

    # Refuse SaaS 3.14 app venv by path heuristic
    exe = sys.executable.replace("\\", "/").lower()
    if "ai-website-analyzer/.venv" in exe and "ai-training" not in exe:
        print("ERROR: appears to be SaaS root .venv — abort")
        return 2
    if sys.version_info[:2] != (3, 11):
        print(
            f"WARNING: expected Python 3.11.x for Unsloth training; got "
            f"{sys.version_info.major}.{sys.version_info.minor}"
        )

    # Import Unsloth before transformers so its patches apply if training later.
    for mod in (
        "unsloth",
        "torch",
        "transformers",
        "peft",
        "trl",
        "datasets",
        "accelerate",
        "safetensors",
        "yaml",
        "pydantic",
        "pandas",
        "sklearn",
    ):
        try:
            if mod == "sklearn":
                import sklearn  # noqa: F401

                ver = getattr(sklearn, "__version__", "?")
            else:
                m = __import__(mod)
                ver = getattr(m, "__version__", "ok")
            print(f"import {mod}: OK ({ver})")
        except Exception as exc:  # noqa: BLE001
            print(f"import {mod}: MISSING ({exc})")

    try:
        import torch

        print(f"torch.cuda.is_available: {torch.cuda.is_available()}")
        if torch.cuda.is_available():
            print(f"cuda device: {torch.cuda.get_device_name(0)}")
            props = torch.cuda.get_device_properties(0)
            print(f"cuda total_memory_GB: {props.total_memory / (1024**3):.2f}")
    except Exception as exc:  # noqa: BLE001
        print(f"torch cuda probe failed: {exc}")

    home = Path.home()
    usage = shutil.disk_usage(str(home))
    print(
        f"disk home free_GB: {usage.free / (1024**3):.1f} "
        f"(total {usage.total / (1024**3):.1f})"
    )
    print(f"HF_HOME: {os.environ.get('HF_HOME', '(default)')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
