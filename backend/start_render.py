"""
Production startup script for Render.com Free Tier:
1. Runs Alembic migrations (alembic upgrade head)
2. Seeds initial roles, courses, taxonomies & default accounts ONLY if users table is empty
3. Starts Uvicorn on 0.0.0.0:$PORT
"""
import os
import subprocess
import sys


def main():
    print("[start_render] Running Alembic migrations...", flush=True)
    subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], check=True)

    auto_seed = os.getenv("AUTO_SEED_ON_EMPTY", "true").strip().lower() in ("1", "true", "yes", "on")
    if auto_seed:
        from app.database import SessionLocal
        from app.models import User

        db = SessionLocal()
        try:
            user_count = db.query(User).count()
        finally:
            db.close()

        if user_count == 0:
            print("[start_render] Database empty (users=0). Running seed.py...", flush=True)
            subprocess.run([sys.executable, "seed.py"], check=True)
        else:
            print(f"[start_render] Database already initialized ({user_count} users). Skipping seed.", flush=True)

    port = os.getenv("PORT", "8000")
    print(f"[start_render] Starting Uvicorn on 0.0.0.0:{port}...", flush=True)
    os.execvp(
        sys.executable,
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", port],
    )


if __name__ == "__main__":
    main()
