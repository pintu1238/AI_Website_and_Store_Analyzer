#!/usr/bin/env python3
"""Phase 2 — GPU / RAM probe + 2B vs 0.8B recommendation (no training)."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path


def _nvidia_smi() -> str:
    try:
        out = subprocess.check_output(
            [
                "nvidia-smi",
                "--query-gpu=name,memory.total,memory.used,memory.free,driver_version",
                "--format=csv,noheader,nounits",
            ],
            text=True,
            stderr=subprocess.STDOUT,
        )
        return out.strip()
    except Exception as exc:  # noqa: BLE001
        return f"nvidia-smi failed: {exc}"


def main() -> int:
    print("=== GPU check ===")
    smi = _nvidia_smi()
    print(f"nvidia-smi csv: {smi}")

    free_vram_mb: float | None = None
    total_vram_mb: float | None = None
    parts = [p.strip() for p in smi.split(",")]
    if len(parts) >= 4 and parts[0] and "failed" not in smi.lower():
        try:
            total_vram_mb = float(parts[1])
            used_vram_mb = float(parts[2])
            free_vram_mb = float(parts[3])
            print(f"parsed total_MB={total_vram_mb} used_MB={used_vram_mb} free_MB={free_vram_mb}")
        except ValueError:
            pass

    mem_available_gb = None
    try:
        meminfo = Path("/proc/meminfo").read_text(encoding="utf-8")
        for line in meminfo.splitlines():
            if line.startswith("MemAvailable:"):
                kb = float(line.split()[1])
                mem_available_gb = kb / (1024**2)
                print(f"MemAvailable_GB: {mem_available_gb:.2f}")
                break
    except OSError:
        print("MemAvailable: (not Linux /proc)")

    # Unsloth guide estimates: 0.8B ~3GB, 2B ~5GB BF16 LoRA (not guarantees)
    recommendation = "0.8B"
    reasons: list[str] = []
    if free_vram_mb is None:
        recommendation = "unknown — fix nvidia-smi first"
        reasons.append("Could not parse free VRAM")
    else:
        free_gb = free_vram_mb / 1024
        if free_gb >= 5.5 and (mem_available_gb is None or mem_available_gb >= 6.0):
            recommendation = "2B (conditional)"
            reasons.append(
                f"Free VRAM ~{free_gb:.1f} GB looks enough for guide ~5 GB 2B LoRA "
                "with batch=1 + gradient checkpointing"
            )
        elif free_gb >= 3.0:
            recommendation = "0.8B"
            reasons.append(
                f"Free VRAM ~{free_gb:.1f} GB — prefer 0.8B (~3 GB guide) for safety"
            )
        else:
            recommendation = "stop — free VRAM too low"
            reasons.append(f"Free VRAM ~{free_gb:.1f} GB is below 0.8B comfort zone")

    if mem_available_gb is not None and mem_available_gb < 5.0:
        recommendation = "0.8B or raise WSL RAM"
        reasons.append(
            f"WSL MemAvailable only {mem_available_gb:.1f} GB — raise .wslconfig memory"
        )

    print(f"RECOMMENDATION: {recommendation}")
    for r in reasons:
        print(f"  - {r}")
    print("Notes: never train 4B/9B locally; never QLoRA-4bit for Qwen3.5 per Unsloth.")
    print("Ollama qwen3.5:9b is inference-only and must not be overwritten.")

    out = Path(__file__).resolve().parents[1] / "reports" / "gpu_check.txt"
    out.write_text(
        "\n".join(
            [
                smi,
                f"recommendation={recommendation}",
                *reasons,
            ]
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"wrote {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
