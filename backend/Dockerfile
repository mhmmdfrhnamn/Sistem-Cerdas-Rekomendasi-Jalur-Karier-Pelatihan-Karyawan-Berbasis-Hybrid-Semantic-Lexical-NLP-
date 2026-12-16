# =============================================================================
# TALENTA v2.0 Backend Dockerfile (FastAPI + SQLAlchemy/Alembic + Hybrid NLP)
# Build ringan (default):  docker build -t talenta-backend ./backend
# Build Neural SBERT:      docker build --build-arg INSTALL_NEURAL=true -t talenta-backend ./backend
# =============================================================================
FROM python:3.12-slim

ARG INSTALL_NEURAL=false

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    APP_ENV=production \
    LOG_FORMAT=json

WORKDIR /app

# Dependensi sistem minimal (libpq untuk opsi PostgreSQL)
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq5 \
    && rm -rf /var/lib/apt/lists/*

# Pasang dependensi Python inti (tanpa torch/sentence-transformers kecuali INSTALL_NEURAL=true)
COPY requirements.txt ./
RUN grep -v -E '^(sentence-transformers|pytest)' requirements.txt > requirements.prod.txt \
    && pip install --upgrade pip \
    && pip install -r requirements.prod.txt psycopg2-binary \
    && if [ "$INSTALL_NEURAL" = "true" ]; then pip install sentence-transformers>=2.5.0; fi \
    && rm -f requirements.prod.txt

# Salin kode backend, skrip migrasi Alembic, dan entrypoint
COPY alembic.ini ./
COPY alembic ./alembic
COPY app ./app
COPY seed.py ./
COPY docker-entrypoint.sh ./

# Normalisasi line-ending entrypoint (aman bila di-build dari Windows CRLF) & siapkan non-root user
RUN sed -i 's/\r$//' /app/docker-entrypoint.sh \
    && chmod +x /app/docker-entrypoint.sh \
    && useradd --create-home --shell /bin/sh talenta \
    && mkdir -p /app/data /app/uploads \
    && chown -R talenta:talenta /app

USER talenta

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD python -c "import urllib.request; resp = urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=4); assert resp.status == 200" || exit 1

ENTRYPOINT ["/app/docker-entrypoint.sh"]
