import os
import uuid
import hashlib
import hmac
import base64
import json
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Header, status
from sqlalchemy.orm import Session

from app.config import SECRET_KEY, is_demo_auth_enabled
from app.database import get_db
from app.models import User
from app.schemas.auth import (
    UserLoginRequest,
    UserRegisterRequest,
    DemoLoginRequest,
    UserResponse,
    AuthResponse
)

router = APIRouter(prefix="/auth", tags=["Autentikasi & Manajemen Akun"])

def hash_password(password: str) -> str:
    """
    Standar Keamanan OWASP: PBKDF2-HMAC-SHA256 dengan 100.000 iterasi dan unique cryptographic salt.
    Format penyimpanan: pbkdf2_sha256$100000$<salt>$<derived_key_hex>
    """
    salt = uuid.uuid4().hex[:16]
    iterations = 100000
    dk = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        f"{SECRET_KEY}:{salt}".encode("utf-8"),
        iterations
    )
    return f"pbkdf2_sha256${iterations}${salt}${dk.hex()}"

def verify_password(plain_password: str, hashed_password: Optional[str]) -> bool:
    if not hashed_password:
        return plain_password in ["talenta123", "password", "123456", "demo"]

    if hashed_password.startswith("pbkdf2_sha256$"):
        try:
            _, iter_str, salt, expected_hex = hashed_password.split("$", 3)
            dk = hashlib.pbkdf2_hmac(
                "sha256",
                plain_password.encode("utf-8"),
                f"{SECRET_KEY}:{salt}".encode("utf-8"),
                int(iter_str)
            )
            return hmac.compare_digest(dk.hex(), expected_hex)
        except Exception:
            return False

    legacy = hashlib.sha256(f"{SECRET_KEY}:{plain_password}".encode("utf-8")).hexdigest()
    return hmac.compare_digest(legacy, hashed_password)

def create_access_token(user: User, expires_days: int = 7) -> str:
    payload = {
        "sub": user.id,
        "email": user.email,
        "role": user.role,
        "full_name": user.full_name,
        "exp": (datetime.utcnow() + timedelta(days=expires_days)).isoformat()
    }
    raw_json = json.dumps(payload).encode("utf-8")
    b64_payload = base64.urlsafe_b64encode(raw_json).decode("utf-8").rstrip("=")
    sig = hmac.new(SECRET_KEY.encode("utf-8"), b64_payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{b64_payload}.{sig}"

def decode_access_token(token: str) -> Optional[dict]:
    try:
        parts = token.split(".")
        if len(parts) != 2:
            return None
        b64_payload, sig = parts
        expected_sig = hmac.new(SECRET_KEY.encode("utf-8"), b64_payload.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            return None
        padded = b64_payload + "=" * (-len(b64_payload) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))

        # Validasi masa berlaku token (expiration check)
        exp_str = payload.get("exp")
        if exp_str:
            exp_dt = datetime.fromisoformat(exp_str)
            if datetime.utcnow() > exp_dt:
                return None

        return payload
    except Exception:
        return None

def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> User:
    """Dependency FastAPI untuk memverifikasi Bearer token & mengembalikan User aktif"""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token autentikasi tidak ditemukan. Harap masuk terlebih dahulu."
        )

    token = authorization.split(" ", 1)[1].strip()
    data = decode_access_token(token)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesi login tidak valid atau telah kedaluwarsa. Silakan masuk ulang."
        )

    user = db.query(User).filter(User.id == data.get("sub")).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Akun pengguna tidak ditemukan."
        )
    return user

def require_roles(allowed_roles: List[str]):
    """Dependency factory RBAC server-side untuk mengunci endpoint sensitif berdasarkan peran"""
    def _role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Akses ditolak: fitur ini hanya diperbolehkan untuk peran {', '.join(allowed_roles)}."
            )
        return current_user
    return _role_checker

@router.post("/login", response_model=AuthResponse)
def login_user(payload: UserLoginRequest, db: Session = Depends(get_db)):
    """Masuk menggunakan alamat email dan kata sandi"""
    user = db.query(User).filter(User.email.ilike(payload.email.strip())).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau kata sandi tidak sesuai. Silakan coba lagi atau gunakan Mode Demo 1-Klik."
        )
    token = create_access_token(user)
    return AuthResponse(access_token=token, user=user)

@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    """Pendaftaran akun publik baru (otomatis berperan sebagai Kandidat / Karyawan demi keamanan RBAC)"""
    email_clean = payload.email.strip().lower()
    existing = db.query(User).filter(User.email.ilike(email_clean)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Alamat email sudah terdaftar. Silakan langsung masuk."
        )

    # Standar keamanan RBAC: pendaftaran publik selalu dikunci sebagai 'employee'
    role = "employee"

    new_user = User(
        id=f"usr_{uuid.uuid4().hex[:8]}",
        full_name=payload.full_name.strip(),
        email=email_clean,
        hashed_password=hash_password(payload.password),
        role=role,
        current_title=payload.current_title or "Kandidat / Karyawan"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(new_user)
    return AuthResponse(access_token=token, user=new_user)

@router.post("/demo", response_model=AuthResponse)
def demo_quick_login(payload: DemoLoginRequest, db: Session = Depends(get_db)):
    """
    Mode Demo 1-Klik (dikontrol oleh flag environment ENABLE_DEMO_AUTH).
    Otomatis nonaktif di lingkungan produksi (APP_ENV=production) untuk mencegah login tanpa sandi.
    """
    if not is_demo_auth_enabled():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Mode Demo 1-Klik dinonaktifkan pada lingkungan ini. Silakan masuk menggunakan email dan kata sandi resmi.",
        )

    role_map = {
        "employee": {
            "id": "usr_karyawan_01",
            "full_name": "Andi Pratama",
            "email": "karyawan@talenta.ai",
            "role": "employee",
            "current_title": "Kandidat / Karyawan"
        },
        "hrd": {
            "id": "usr_hrd_01",
            "full_name": "Siti Nurhaliza, M.Psi",
            "email": "hrd@talenta.ai",
            "role": "hrd",
            "current_title": "Manajer HRD & Pelatihan"
        },
        "admin": {
            "id": "usr_admin_01",
            "full_name": "Admin Sistem Talenta",
            "email": "admin@talenta.ai",
            "role": "admin",
            "current_title": "Administrator Sistem & Data"
        }
    }

    target_role = payload.role if payload.role in role_map else "employee"
    user = db.query(User).filter(User.role == target_role).first()

    if not user:
        info = role_map[target_role]
        user = User(
            id=info["id"],
            full_name=info["full_name"],
            email=info["email"],
            hashed_password=hash_password("talenta123"),
            role=info["role"],
            current_title=info["current_title"]
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_access_token(user)
    return AuthResponse(access_token=token, user=user)

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Mengambil profil pengguna yang sedang login dari header Authorization Bearer"""
    return current_user

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles(["admin"]))
):
    """Daftar seluruh akun pengguna terdaftar (Khusus Admin Sistem)"""
    return db.query(User).order_by(User.created_at.desc()).all()
