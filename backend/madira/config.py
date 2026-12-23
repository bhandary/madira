from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
# Repo-root `.env` is a template for the process environment. Existing variables win.
load_dotenv(ROOT.parent / ".env")
DATA_DIR = Path(os.environ.get("MADIRA_DATA_DIR", ROOT / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    f"sqlite:///{(DATA_DIR / 'madira.db').as_posix()}",
)

FRONTEND_ORIGIN = os.environ.get("MADIRA_FRONTEND_ORIGIN", "http://localhost:3000")
HOST = os.environ.get("MADIRA_HOST", "0.0.0.0")
PORT = int(os.environ.get("MADIRA_PORT", "8123"))

CATALOG_ID = "madira://beverage-catalog"


def status_payload() -> dict:
    """Live status. A key saved in Settings overrides env vars without a restart."""
    from madira.llm_runtime import describe_runtime, resolve_runtime

    info = describe_runtime(resolve_runtime())
    return {
        "app": "madira",
        **info,
        "database": "postgres" if DATABASE_URL.startswith("postgres") else "sqlite",
    }
