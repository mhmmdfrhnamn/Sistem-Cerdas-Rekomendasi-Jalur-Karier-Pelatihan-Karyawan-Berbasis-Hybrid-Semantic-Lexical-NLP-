from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.config import PROJECT_NAME, PROJECT_VERSION, API_V1_STR
from app.api import analyze, roles, courses, analytics

app = FastAPI(
    title=PROJECT_NAME,
    version=PROJECT_VERSION,
    description="REST API Sistem Cerdas Rekomendasi Jalur Karir & Pelatihan Karyawan berbasis Hybrid Semantic-Lexical NLP (Tugas Besar Sistem Cerdas - Semester 7)",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Konfigurasi Cross-Origin Resource Sharing (CORS) untuk koneksi ke Frontend React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mounting Routers
app.include_router(analyze.router, prefix=API_V1_STR)
app.include_router(roles.router, prefix=API_V1_STR)
app.include_router(courses.router, prefix=API_V1_STR)
app.include_router(analytics.router, prefix=API_V1_STR)

@app.get("/", tags=["Health Check"])
def root():
    return {
        "status": "online",
        "system": PROJECT_NAME,
        "version": PROJECT_VERSION,
        "documentation": "/docs",
        "endpoints": {
            "analyze_resume": f"{API_V1_STR}/analyze/resume",
            "analyze_manual_skills": f"{API_V1_STR}/analyze/skills",
            "roles": f"{API_V1_STR}/roles",
            "courses": f"{API_V1_STR}/courses",
            "analytics_summary": f"{API_V1_STR}/analytics/summary"
        }
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
