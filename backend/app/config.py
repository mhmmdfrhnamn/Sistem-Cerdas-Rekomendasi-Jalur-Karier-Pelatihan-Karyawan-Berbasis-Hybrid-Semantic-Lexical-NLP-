import logging
import os
import tempfile
from pathlib import Path
from typing import List

logger = logging.getLogger("talenta.config")

# Paths (gunakan /tmp pada lingkungan serverless read-only seperti Vercel)
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_SEED_DIR = BASE_DIR / "app" / "data_seed"
if os.getenv("VERCEL"):
    UPLOAD_DIR = Path(tempfile.gettempdir()) / "talenta_uploads"
else:
    UPLOAD_DIR = BASE_DIR / "uploads"
try:
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
except OSError:
    UPLOAD_DIR = Path(tempfile.gettempdir()) / "talenta_uploads"
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Environment Mode ("development" | "staging" | "production")
APP_ENV = os.getenv("APP_ENV", "development").strip().lower()

# Security: Secret Key Guard
_DEFAULT_DEV_SECRET = "talenta_architect_v2_secret_key_sistem_cerdas"
_env_secret = os.getenv("TALENTA_SECRET_KEY", "").strip()

if not _env_secret:
    if APP_ENV == "production":
        raise RuntimeError(
            "TALENTA_SECRET_KEY wajib diatur melalui environment variable pada mode production!"
        )
    logger.warning(
        "TALENTA_SECRET_KEY tidak ditemukan di environment; menggunakan kunci fallback development. "
        "Jangan gunakan kunci default ini di produksi."
    )
    SECRET_KEY = _DEFAULT_DEV_SECRET
else:
    SECRET_KEY = _env_secret


def is_demo_auth_enabled() -> bool:
    """
    Menentukan apakah endpoint POST /api/auth/demo diizinkan aktif.
    Default: aktif di development, NONAKTIF otomatis di production kecuali
    ENABLE_DEMO_AUTH=true diatur secara eksplisit.
    """
    env_mode = os.getenv("APP_ENV", APP_ENV).strip().lower()
    raw = os.getenv("ENABLE_DEMO_AUTH")
    if raw is None:
        return env_mode != "production"
    return raw.strip().lower() in ("1", "true", "yes", "on")


# Security: Explicit CORS Origins (tidak memakai wildcard '*' bersama allow_credentials=True)
_DEFAULT_ORIGINS = (
    "http://localhost:5173,"
    "http://127.0.0.1:5173,"
    "http://localhost:3000,"
    "http://127.0.0.1:3000,"
    "http://localhost:4173,"
    "http://127.0.0.1:4173"
)


def get_allowed_origins() -> List[str]:
    raw = os.getenv("ALLOWED_ORIGINS", _DEFAULT_ORIGINS).strip()
    origins = [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()] if raw else []
    for env_key in ("VERCEL_URL", "VERCEL_PROJECT_PRODUCTION_URL"):
        val = os.getenv(env_key, "").strip().rstrip("/")
        if val:
            url = val if val.startswith(("http://", "https://")) else f"https://{val}"
            if url not in origins:
                origins.append(url)
    return origins


ALLOWED_ORIGINS = get_allowed_origins()

# Database (normalisasi postgres:// -> postgresql:// untuk kompatibilitas SQLAlchemy 2.0 & Neon/Render)
_raw_db_url = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'career_ai.db'}").strip()
if _raw_db_url.startswith("postgres://"):
    _raw_db_url = "postgresql://" + _raw_db_url[len("postgres://"):]
DATABASE_URL = _raw_db_url

# AI / NLP Settings
SENTENCE_MODEL_NAME = os.getenv("SENTENCE_MODEL_NAME", "all-MiniLM-L6-v2").strip() or "all-MiniLM-L6-v2"
DEFAULT_ALPHA_WEIGHT = 0.6  # 60% lexical hard-skills, 40% semantic sentence embedding
NLP_CACHE_TTL_SECONDS = max(0, int(os.getenv("NLP_CACHE_TTL_SECONDS", "300")))


def get_neural_embeddings_setting() -> str:
    """
    Mode aktivasi Neural Sentence-Transformers via env ENABLE_NEURAL_EMBEDDINGS:
    - 'auto'  (default): aktifkan SBERT otomatis jika paket & bobot model tersedia, selain itu fallback TF-IDF.
    - 'true'           : paksa percobaan aktivasi SBERT (catat alasan jelas jika gagal).
    - 'false'          : nonaktifkan SBERT secara eksplisit (mode ringan TF-IDF N-Gram).
    """
    raw = os.getenv("ENABLE_NEURAL_EMBEDDINGS", "auto").strip().lower()
    if raw in ("0", "false", "no", "off"):
        return "false"
    if raw in ("1", "true", "yes", "on"):
        return "true"
    return "auto"

# Logging Settings
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").strip().upper() or "INFO"
LOG_FORMAT = os.getenv("LOG_FORMAT", "json").strip().lower() or "json"

# System Metadata
PROJECT_NAME = "Talenta AI - Sistem Cerdas Rekomendasi Karir & Pelatihan"
PROJECT_VERSION = "2.0.0"
API_V1_STR = "/api"
