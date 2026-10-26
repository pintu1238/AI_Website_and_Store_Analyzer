"""Start the Celery worker (Windows-friendly solo pool).

Usage (from backend/):
  ..\\.venv\\Scripts\\python run_worker.py
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

os.environ["PYTHONPATH"] = (
    f"{SRC}{os.pathsep}{os.environ['PYTHONPATH']}"
    if os.environ.get("PYTHONPATH")
    else str(SRC)
)

from workers.celery_app import celery_app  # noqa: E402


if __name__ == "__main__":
    # prefork is unreliable on Windows; solo is correct for local Day 8.
    # without-mingle/gossip avoids Redis Lua binding issues on Redis 5 Windows builds.
    celery_app.worker_main(
        argv=[
            "worker",
            "--loglevel=INFO",
            "--pool=solo",
            "--hostname=analyzer@%h",
            "--without-mingle",
            "--without-gossip",
            "--without-heartbeat",
        ]
    )
