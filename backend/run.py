import os
import sys
from pathlib import Path

import uvicorn

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

os.environ["PYTHONPATH"] = (
    f"{SRC}{os.pathsep}{os.environ['PYTHONPATH']}"
    if os.environ.get("PYTHONPATH")
    else str(SRC)
)

from config.settings import get_settings  # noqa: E402


if __name__ == "__main__":
    settings = get_settings()
    port = settings.port or settings.api_port
    # reload only in local development — production uses Dockerfile CMD / Railway startCommand
    use_reload = settings.app_env.lower() in {"development", "dev", "local"}
    uvicorn.run(
        "main:app",
        host=settings.api_host,
        port=port,
        reload=use_reload,
        reload_dirs=[str(SRC)] if use_reload else None,
    )
