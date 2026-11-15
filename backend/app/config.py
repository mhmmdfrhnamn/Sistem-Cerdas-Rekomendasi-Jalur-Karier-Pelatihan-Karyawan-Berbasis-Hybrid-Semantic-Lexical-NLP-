import os
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_SEED_DIR = BASE_DIR / "app" / "data_seed"
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Database
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'career_ai.db'}")

# AI / NLP Settings
SENTENCE_MODEL_NAME = "all-MiniLM-L6-v2"
DEFAULT_ALPHA_WEIGHT = 0.6  # 60% lexical hard-skills, 40% semantic sentence embedding

# System Metadata
PROJECT_NAME = "Talenta AI - Sistem Cerdas Rekomendasi Karir & Pelatihan"
PROJECT_VERSION = "2.0.0"
API_V1_STR = "/api"
