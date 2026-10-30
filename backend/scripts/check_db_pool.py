"""Quick connectivity check for session vs transaction pooler. Prints no secrets."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
sys.path.insert(0, str(SRC))

from sqlalchemy import create_engine, text  # noqa: E402

from config.settings import get_settings, resolve_supabase_database_url  # noqa: E402


def probe(label: str, url: str) -> None:
    port = "6543" if ":6543" in url else "5432" if ":5432" in url else "other"
    engine = create_engine(
        url,
        pool_pre_ping=True,
        connect_args={"connect_timeout": 8, "prepare_threshold": None},
    )
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print(f"{label} port={port} OK")
    except Exception as exc:  # noqa: BLE001
        msg = str(exc).split("\n")[0][:180]
        print(f"{label} port={port} FAIL: {msg}")
    finally:
        engine.dispose()


def main() -> None:
    settings = get_settings()
    raw = settings.database_url
    tx = resolve_supabase_database_url(raw)
    probe("session_or_raw", raw)
    probe("transaction", tx)


if __name__ == "__main__":
    main()
