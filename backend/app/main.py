import logging
import os
import time
import uuid

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import (
    PROJECT_NAME,
    PROJECT_VERSION,
    API_V1_STR,
    APP_ENV,
    ALLOWED_ORIGINS,
    is_demo_auth_enabled,
)
from app.logging_config import configure_logging
from app.database import engine, Base, get_db
from app import models as _models  # noqa: F401 - pastikan seluruh tabel terdaftar di Base.metadata
from app.api import analyze, roles, courses, analytics, auth, taxonomies, audit
from app.engine.embedding_engine import EmbeddingEngine
from app.engine.hybrid_matcher import get_role_cache_status
from app.engine.taxonomy_matcher import get_taxonomy_cache_status

# Inisialisasi structured JSON logging terpusat sebelum startup
configure_logging()
http_logger = logging.getLogger("talenta.http")

# Pastikan seluruh skema tabel tersedia saat server startup
try:
    Base.metadata.create_all(bind=engine)
except Exception as _init_exc:
    if os.getenv("VERCEL"):
        http_logger.warning("Penundaan inisialisasi tabel saat cold start serverless: %s", _init_exc)
    else:
        raise

app = FastAPI(
    title=PROJECT_NAME,
    version=PROJECT_VERSION,
    description="REST API Sistem Cerdas Rekomendasi Jalur Karir & Pelatihan Karyawan berbasis Hybrid Semantic-Lexical NLP (Web React & Mobile Flutter)",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Konfigurasi CORS ketat sesuai standar OWASP (tidak pernah '*' + allow_credentials=True)
# Pada mode development, izinkan seluruh port localhost/127.0.0.1 (termasuk Flutter Web random port)
_use_wildcard = "*" in ALLOWED_ORIGINS
_dev_localhost_regex = (
    r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
    if (APP_ENV != "production" and not _use_wildcard)
    else None
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if _use_wildcard else ALLOWED_ORIGINS,
    allow_origin_regex=_dev_localhost_regex,
    allow_credentials=not _use_wildcard,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "X-Request-ID"],
    expose_headers=["X-Total-Count", "X-Request-ID"],
)


@app.middleware("http")
async def request_logging_and_security_headers(request: Request, call_next):
    """
    Middleware gabungan untuk:
    1. Melampirkan X-Request-ID korelasi log & mencatat structured HTTP access log.
    2. Melampirkan header keamanan standar OWASP pada seluruh respons HTTP.
    """
    req_id = request.headers.get("X-Request-ID") or uuid.uuid4().hex[:12]
    start = time.perf_counter()
    client_ip = request.client.host if request.client else "unknown"

    try:
        response = await call_next(request)
    except Exception:
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        http_logger.exception(
            "Unhandled server exception",
            extra={
                "event": "http_request_error",
                "request_id": req_id,
                "method": request.method,
                "path": request.url.path,
                "duration_ms": duration_ms,
                "client_ip": client_ip,
            },
        )
        raise

    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["X-Request-ID"] = req_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    if APP_ENV == "production":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

    log_extra = {
        "event": "http_request",
        "request_id": req_id,
        "method": request.method,
        "path": request.url.path,
        "status_code": response.status_code,
        "duration_ms": duration_ms,
        "client_ip": client_ip,
    }
    if response.status_code >= 500:
        http_logger.error("HTTP %s %s -> %s", request.method, request.url.path, response.status_code, extra=log_extra)
    elif response.status_code >= 400:
        http_logger.warning("HTTP %s %s -> %s", request.method, request.url.path, response.status_code, extra=log_extra)
    else:
        http_logger.info("HTTP %s %s -> %s", request.method, request.url.path, response.status_code, extra=log_extra)

    return response


# Mounting Routers
app.include_router(auth.router, prefix=API_V1_STR)
app.include_router(analyze.router, prefix=API_V1_STR)
app.include_router(roles.router, prefix=API_V1_STR)
app.include_router(courses.router, prefix=API_V1_STR)
app.include_router(taxonomies.router, prefix=API_V1_STR)
app.include_router(analytics.router, prefix=API_V1_STR)
app.include_router(audit.router, prefix=API_V1_STR)


@app.get("/", tags=["Health Check"])
def root():
    return {
        "status": "online",
        "environment": APP_ENV,
        "demo_auth_enabled": is_demo_auth_enabled(),
        "system": PROJECT_NAME,
        "version": PROJECT_VERSION,
        "documentation": "/docs",
        "nlp_engine": EmbeddingEngine().get_status(),
        "role_vector_cache": get_role_cache_status(),
        "taxonomy_cache": get_taxonomy_cache_status(),
        "endpoints": {
            "health": f"{API_V1_STR}/health",
            "audit_logs": f"{API_V1_STR}/audit-logs",
            "auth_login": f"{API_V1_STR}/auth/login",
            "auth_register": f"{API_V1_STR}/auth/register",
            "auth_demo": f"{API_V1_STR}/auth/demo",
            "analyze_resume": f"{API_V1_STR}/analyze/resume",
            "analyze_manual_skills": f"{API_V1_STR}/analyze/skills",
            "analyze_history": f"{API_V1_STR}/analyze/history",
            "roles": f"{API_V1_STR}/roles",
            "courses": f"{API_V1_STR}/courses",
            "taxonomies": f"{API_V1_STR}/taxonomies",
            "analytics_public_counts": f"{API_V1_STR}/analytics/public-counts",
            "analytics_summary": f"{API_V1_STR}/analytics/summary",
        },
    }


@app.get(f"{API_V1_STR}/health", tags=["Health Check"])
def health_check(db: Session = Depends(get_db)):
    """
    Healthcheck produksi:
    - Live ping database (`SELECT 1`) beserta latensi milidetik (503 jika DB gagal)
    - Status mesin NLP aktif (Neural SBERT vs TF-IDF fallback)
    - Status RoleVectorCache & TaxonomyMatcher cache
    """
    db_start = time.perf_counter()
    db_status = "ok"
    db_dialect = engine.dialect.name
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"
        http_logger.exception("Healthcheck database ping failed", extra={"event": "healthcheck_db_error"})
    db_latency_ms = round((time.perf_counter() - db_start) * 1000, 2)

    payload = {
        "status": "ok" if db_status == "ok" else "degraded",
        "environment": APP_ENV,
        "version": PROJECT_VERSION,
        "database": {
            "status": db_status,
            "dialect": db_dialect,
            "latency_ms": db_latency_ms,
        },
        "nlp_engine": EmbeddingEngine().get_status(),
        "role_vector_cache": get_role_cache_status(),
        "taxonomy_cache": get_taxonomy_cache_status(),
    }
    if db_status != "ok":
        return JSONResponse(status_code=503, content=payload)
    return payload


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
