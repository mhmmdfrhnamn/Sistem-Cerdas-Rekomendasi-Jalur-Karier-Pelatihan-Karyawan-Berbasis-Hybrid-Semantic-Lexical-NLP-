"""
Vercel Python Serverless Function Entrypoint for Talenta FastAPI Backend.
- Adds `backend/` to sys.path
- Auto-initializes tables & seeds default data on cold start if Neon PostgreSQL is empty
- Exposes ASGI `app` directly for Vercel
"""
import os
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Default to lightweight TF-IDF mode on Vercel Serverless (250 MB function limit)
os.environ.setdefault("ENABLE_NEURAL_EMBEDDINGS", "false")

from sqlalchemy import inspect as sa_inspect, text  # noqa: E402
from app.database import Base, SessionLocal, engine  # type: ignore[import-not-found]  # noqa: E402
from app.models import User  # type: ignore[import-not-found]  # noqa: E402
from app.main import app  # type: ignore[import-not-found]  # noqa: E402

_BOOTSTRAPPED = False


def _ensure_additive_columns() -> None:
    """Pastikan kolom tambahan terbaru tersedia pada database produksi yang sudah ada (idempoten)."""
    try:
        inspector = sa_inspect(engine)
        if inspector.has_table("analysis_records"):
            cols = {c["name"] for c in inspector.get_columns("analysis_records")}
            with engine.begin() as conn:
                if "feedback_helpful" not in cols:
                    conn.execute(text("ALTER TABLE analysis_records ADD COLUMN feedback_helpful BOOLEAN"))
                if "feedback_note" not in cols:
                    conn.execute(text("ALTER TABLE analysis_records ADD COLUMN feedback_note TEXT"))
    except Exception as exc:
        print(f"[vercel-bootstrap] Warning: additive column sync skipped ({exc})", flush=True)


def _bootstrap_database_once() -> None:
    global _BOOTSTRAPPED
    if _BOOTSTRAPPED:
        return
    try:
        Base.metadata.create_all(bind=engine)
        _ensure_additive_columns()
        auto_seed = os.getenv("AUTO_SEED_ON_EMPTY", "true").strip().lower() in ("1", "true", "yes", "on")
        if auto_seed:
            db = SessionLocal()
            try:
                user_count = db.query(User).count()
            finally:
                db.close()
            if user_count == 0:
                from seed import run_seed  # type: ignore[import-not-found]
                run_seed()
        _BOOTSTRAPPED = True
    except Exception as exc:
        print(f"[vercel-bootstrap] Warning: database bootstrap skipped ({exc})", flush=True)


_bootstrap_database_once()
