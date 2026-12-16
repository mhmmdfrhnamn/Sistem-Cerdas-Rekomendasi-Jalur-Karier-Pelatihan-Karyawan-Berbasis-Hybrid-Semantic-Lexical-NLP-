from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.config import (
    PROJECT_NAME,
    PROJECT_VERSION,
    API_V1_STR,
    APP_ENV,
    ALLOWED_ORIGINS,
    is_demo_auth_enabled,
)
from app.database import engine, Base
from app import models as _models  # noqa: F401 - pastikan seluruh tabel terdaftar di Base.metadata
from app.api import analyze, roles, courses, analytics, auth, taxonomies
from app.engine.embedding_engine import EmbeddingEngine
from app.engine.hybrid_matcher import get_role_cache_status
from app.engine.taxonomy_matcher import get_taxonomy_cache_status

# Pastikan seluruh skema tabel tersedia saat server startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=PROJECT_NAME,
    version=PROJECT_VERSION,
    description="REST API Sistem Cerdas Rekomendasi Jalur Karir & Pelatihan Karyawan berbasis Hybrid Semantic-Lexical NLP (Web React & Mobile Flutter)",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Konfigurasi CORS ketat sesuai standar OWASP (tidak pernah '*' + allow_credentials=True)
_use_wildcard = "*" in ALLOWED_ORIGINS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if _use_wildcard else ALLOWED_ORIGINS,
    allow_credentials=not _use_wildcard,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
    expose_headers=["X-Total-Count"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Menambahkan header keamanan standar OWASP pada seluruh respons HTTP."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    return response

# Mounting Routers
app.include_router(auth.router, prefix=API_V1_STR)
app.include_router(analyze.router, prefix=API_V1_STR)
app.include_router(roles.router, prefix=API_V1_STR)
app.include_router(courses.router, prefix=API_V1_STR)
app.include_router(taxonomies.router, prefix=API_V1_STR)
app.include_router(analytics.router, prefix=API_V1_STR)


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
def health_check():
    """Status kesehatan server, mode mesin NLP aktif (Neural SBERT vs TF-IDF), dan cache vektor role."""
    return {
        "status": "ok",
        "environment": APP_ENV,
        "version": PROJECT_VERSION,
        "nlp_engine": EmbeddingEngine().get_status(),
        "role_vector_cache": get_role_cache_status(),
        "taxonomy_cache": get_taxonomy_cache_status(),
    }


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
