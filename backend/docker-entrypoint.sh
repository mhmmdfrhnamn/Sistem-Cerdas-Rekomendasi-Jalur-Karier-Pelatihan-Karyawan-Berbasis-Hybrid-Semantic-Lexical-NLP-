#!/bin/sh
set -eu

echo '{"level":"INFO","logger":"talenta.entrypoint","message":"Menjalankan migrasi Alembic (alembic upgrade head)..."}'
python -m alembic upgrade head

if [ "${AUTO_SEED_ON_EMPTY:-true}" = "true" ]; then
  USER_COUNT="$(python -c "from app.database import SessionLocal; from app.models import User; db = SessionLocal(); print(db.query(User).count()); db.close()")"
  if [ "${USER_COUNT}" = "0" ]; then
    echo '{"level":"INFO","logger":"talenta.entrypoint","message":"Database masih kosong; menjalankan python seed.py..."}'
    python seed.py
  fi
fi

WORKERS="${UVICORN_WORKERS:-1}"
echo "{\"level\":\"INFO\",\"logger\":\"talenta.entrypoint\",\"message\":\"Menyalakan server Uvicorn FastAPI (workers=${WORKERS})...\"}"
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers "${WORKERS}"
