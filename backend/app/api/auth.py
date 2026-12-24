import os
import uuid
import hashlib
import hmac
import base64
import json
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from typing import Deque, Dict, List, Optional, Tuple
from fastapi import APIRouter, Cookie, Depends, HTTPException, Header, Query, Request, Response, status
from pydantic import BaseModel, field_validator
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.config import APP_ENV, SECRET_KEY, is_demo_auth_enabled
from app.database import get_db
from app.models import User, AnalysisRecord, AuditLog
from app.services.audit import record_audit_log
from app.services.mailer import send_password_reset_email
from app.services.rate_limiter import HybridLoginRateLimiter, HybridIPActionRateLimiter
from app.schemas.auth import (
    UserLoginRequest,
    UserRegisterRequest,
    DemoLoginRequest,
    AdminCreateUserRequest,
    AdminUpdateUserRoleRequest,
    UpdateProfileRequest,
    ChangePasswordRequest,
    UserResponse,
    AuthResponse
)

router = APIRouter(prefix="/auth", tags=["Autentikasi & Manajemen Akun"])


class _LoginRateLimiter:
    """Thread-safe sliding-window rate limiter untuk mencegah brute-force & password spraying."""

    def __init__(
        self,
        max_failures: int = 5,
        max_ip_failures: int = 20,
        window_seconds: int = 60,
    ):
        self.max_failures = max_failures
        self.max_ip_failures = max_ip_failures
        self.window_seconds = window_seconds
        self._lock = threading.Lock()
        self._failures: Dict[Tuple[str, str], Deque[float]] = defaultdict(deque)
        self._ip_failures: Dict[str, Deque[float]] = defaultdict(deque)

    def _prune(self, bucket: Deque[float], now: float) -> None:
        cutoff = now - self.window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()

    def check_allowed(self, client_ip: str, email_key: str) -> Optional[int]:
        now = time.monotonic()
        pair_key = (client_ip, email_key)
        with self._lock:
            pair_bucket = self._failures[pair_key]
            self._prune(pair_bucket, now)
            if len(pair_bucket) >= self.max_failures:
                return max(1, int(self.window_seconds - (now - pair_bucket[0])))

            ip_bucket = self._ip_failures[client_ip]
            self._prune(ip_bucket, now)
            if len(ip_bucket) >= self.max_ip_failures:
                return max(1, int(self.window_seconds - (now - ip_bucket[0])))
            return None

    def record_failure(self, client_ip: str, email_key: str) -> None:
        now = time.monotonic()
        pair_key = (client_ip, email_key)
        with self._lock:
            pair_bucket = self._failures[pair_key]
            self._prune(pair_bucket, now)
            pair_bucket.append(now)

            ip_bucket = self._ip_failures[client_ip]
            self._prune(ip_bucket, now)
            ip_bucket.append(now)

    def reset(self, client_ip: str, email_key: str) -> None:
        with self._lock:
            self._failures.pop((client_ip, email_key), None)


class _IPActionRateLimiter:
    """Thread-safe sliding-window rate limiter berbasis IP untuk endpoint publik (mis. registrasi)."""

    def __init__(self, max_requests: int = 10, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._lock = threading.Lock()
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    def _prune(self, bucket: Deque[float], now: float) -> None:
        cutoff = now - self.window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()

    def consume(self, client_ip: str) -> Optional[int]:
        now = time.monotonic()
        with self._lock:
            bucket = self._hits[client_ip]
            self._prune(bucket, now)
            if len(bucket) >= self.max_requests:
                return max(1, int(self.window_seconds - (now - bucket[0])))
            bucket.append(now)
            return None


_login_rate_limiter = HybridLoginRateLimiter(max_failures=5, max_ip_failures=20, window_seconds=60)
_change_pw_rate_limiter = HybridLoginRateLimiter(max_failures=5, max_ip_failures=20, window_seconds=60)
_register_rate_limiter = HybridIPActionRateLimiter(max_requests=10, window_seconds=60)


def _password_fingerprint(hashed_password: Optional[str]) -> str:
    """Sidik jari pendek dari hash sandi untuk mencabut token lama saat sandi diubah."""
    return hashlib.sha256(f"{SECRET_KEY}:{hashed_password or ''}".encode("utf-8")).hexdigest()[:16]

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
    if not hashed_password or not plain_password:
        return False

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
        "pwd_fp": _password_fingerprint(getattr(user, "hashed_password", None)),
        "exp": (datetime.now(timezone.utc) + timedelta(days=expires_days)).isoformat()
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

        # Validasi masa berlaku token (timezone-aware UTC expiration check)
        exp_str = payload.get("exp")
        if exp_str:
            exp_dt = datetime.fromisoformat(exp_str)
            if exp_dt.tzinfo is None:
                exp_dt = exp_dt.replace(tzinfo=timezone.utc)
            if datetime.now(timezone.utc) > exp_dt:
                return None

        return payload
    except Exception:
        return None

SESSION_COOKIE_NAME = "talenta_session"


def _set_session_cookie(response: Optional[Response], token: str) -> None:
    if response is None:
        return
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=(APP_ENV == "production"),
        max_age=7 * 24 * 60 * 60,
        path="/",
    )


def _extract_token(authorization: Optional[str], cookie_token: Optional[str]) -> Optional[str]:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization.split(" ", 1)[1].strip()
    if cookie_token and cookie_token.strip():
        return cookie_token.strip()
    return None


def create_password_reset_token(user: User, expires_minutes: int = 15) -> str:
    payload = {
        "sub": user.id,
        "email": user.email,
        "purpose": "password_reset",
        "pwd_fp": _password_fingerprint(getattr(user, "hashed_password", None)),
        "exp": (datetime.now(timezone.utc) + timedelta(minutes=expires_minutes)).isoformat(),
    }
    raw_json = json.dumps(payload).encode("utf-8")
    b64_payload = base64.urlsafe_b64encode(raw_json).decode("utf-8").rstrip("=")
    sig = hmac.new(SECRET_KEY.encode("utf-8"), b64_payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{b64_payload}.{sig}"


def get_optional_current_user(
    authorization: Optional[str] = Header(None),
    talenta_session: Optional[str] = Cookie(None),
    db: Session = Depends(get_db),
) -> Optional[User]:
    """Dependency FastAPI opsional: mendukung Bearer header maupun HttpOnly cookie."""
    token = _extract_token(authorization, talenta_session)
    if not token:
        return None
    data = decode_access_token(token)
    if not data or data.get("purpose") == "password_reset":
        return None
    user = db.query(User).filter(User.id == data.get("sub")).first()
    if not user:
        return None
    token_fp = data.get("pwd_fp")
    if token_fp is not None and not hmac.compare_digest(
        str(token_fp), _password_fingerprint(user.hashed_password)
    ):
        return None
    return user

def get_current_user(
    authorization: Optional[str] = Header(None),
    talenta_session: Optional[str] = Cookie(None),
    db: Session = Depends(get_db),
) -> User:
    """Dependency FastAPI untuk memverifikasi Bearer token atau HttpOnly cookie & mengembalikan User aktif"""
    token = _extract_token(authorization, talenta_session)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token autentikasi tidak ditemukan. Harap masuk terlebih dahulu."
        )

    data = decode_access_token(token)
    if not data or data.get("purpose") == "password_reset":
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

    token_fp = data.get("pwd_fp")
    if token_fp is not None and not hmac.compare_digest(
        str(token_fp), _password_fingerprint(user.hashed_password)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesi telah berakhir karena kata sandi diubah. Silakan masuk kembali."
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
def login_user(
    payload: UserLoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    """Masuk menggunakan alamat email dan kata sandi (dilengkapi proteksi rate limiting & HttpOnly cookie)"""
    client_ip = request.client.host if (request is not None and request.client) else "local"
    email_key = payload.email.strip().lower()

    retry_after = _login_rate_limiter.check_allowed(client_ip, email_key)
    if retry_after is not None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Terlalu banyak percobaan login gagal. Coba lagi dalam {retry_after} detik.",
            headers={"Retry-After": str(retry_after)},
        )

    user = db.query(User).filter(User.email.ilike(email_key)).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        _login_rate_limiter.record_failure(client_ip, email_key)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau kata sandi tidak sesuai. Silakan periksa kembali atau gunakan Lupa Kata Sandi.",
        )

    _login_rate_limiter.reset(client_ip, email_key)
    token = create_access_token(user)
    _set_session_cookie(response, token)
    return AuthResponse(access_token=token, user=user)

@router.post("/logout")
def logout_user(response: Response):
    """Menghapus HttpOnly session cookie secara aman di sisi server."""
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")
    return {"status": "logged_out"}


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def validate_new_pw(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Kata sandi baru minimal 8 karakter.")
        if not any(c.isalpha() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("Kata sandi baru wajib mengandung kombinasi huruf dan angka.")
        return v


@router.post("/forgot-password")
def forgot_password(
    payload: ForgotPasswordRequest,
    request: Request = None,
    db: Session = Depends(get_db),
):
    """Meminta token reset kata sandi bertanda waktu (15 menit) dengan perlindungan anti-enumerasi email."""
    client_ip = request.client.host if (request is not None and request.client) else "local"
    retry_after = _register_rate_limiter.consume(client_ip)
    if retry_after is not None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Terlalu banyak permintaan reset kata sandi. Coba lagi dalam {retry_after} detik.",
            headers={"Retry-After": str(retry_after)},
        )

    email_clean = payload.email.strip().lower()
    user = db.query(User).filter(User.email.ilike(email_clean)).first()
    res = {
        "message": "Jika email terdaftar di sistem, instruksi reset kata sandi telah disiapkan (berlaku 15 menit).",
    }
    if user:
        reset_token = create_password_reset_token(user, expires_minutes=15)
        send_password_reset_email(user.email, user.full_name, reset_token)
        if APP_ENV != "production":
            res["dev_reset_token"] = reset_token
    return res


@router.post("/reset-password")
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    """Mengatur ulang kata sandi menggunakan token reset yang sah dan membatalkan seluruh sesi lama."""
    data = decode_access_token(payload.token.strip())
    if not data or data.get("purpose") != "password_reset":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token reset kata sandi tidak valid atau sudah kedaluwarsa.",
        )

    user = db.query(User).filter(User.id == data.get("sub")).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Akun pengguna tidak ditemukan.")

    token_fp = data.get("pwd_fp")
    if token_fp is not None and not hmac.compare_digest(
        str(token_fp), _password_fingerprint(user.hashed_password)
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token reset ini sudah pernah digunakan. Silakan minta token baru.",
        )

    user.hashed_password = hash_password(payload.new_password)
    db.commit()
    record_audit_log(
        db,
        actor=user,
        action="RESET_PASSWORD",
        entity_type="user",
        entity_id=user.id,
        summary=f"Pengguna '{user.email}' mengatur ulang kata sandi melalui token reset.",
    )
    return {"status": "password_reset", "message": "Kata sandi berhasil diperbarui. Silakan masuk kembali."}

@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register_user(
    payload: UserRegisterRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    """Pendaftaran akun publik baru (dilengkapi rate limiting IP & dikunci ke peran 'employee')"""
    client_ip = request.client.host if (request is not None and request.client) else "local"
    retry_after = _register_rate_limiter.consume(client_ip)
    if retry_after is not None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Terlalu banyak percobaan pendaftaran dari alamat IP ini. Coba lagi dalam {retry_after} detik.",
            headers={"Retry-After": str(retry_after)},
        )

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
    _set_session_cookie(response, token)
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

@router.put("/me", response_model=UserResponse)
def update_current_user_profile(
    payload: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Memperbarui nama lengkap atau jabatan pengguna yang sedang login"""
    if payload.full_name is None and payload.current_title is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Harap sertakan minimal satu kolom profil (full_name atau current_title) untuk diperbarui.",
        )

    if payload.full_name is not None:
        current_user.full_name = payload.full_name
    if payload.current_title is not None:
        current_user.current_title = payload.current_title

    db.commit()
    db.refresh(current_user)
    return current_user

@router.put("/change-password")
def change_current_user_password(
    payload: ChangePasswordRequest,
    request: Request,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Mengganti kata sandi pengguna aktif setelah memverifikasi kata sandi lama.
    Dilengkapi rate limiting dan mencabut seluruh token sesi lama secara otomatis.
    """
    client_ip = request.client.host if (request is not None and request.client) else "local"
    retry_after = _change_pw_rate_limiter.check_allowed(client_ip, current_user.id)
    if retry_after is not None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Terlalu banyak percobaan ganti kata sandi gagal. Coba lagi dalam {retry_after} detik.",
            headers={"Retry-After": str(retry_after)},
        )

    if not verify_password(payload.current_password, current_user.hashed_password):
        _change_pw_rate_limiter.record_failure(client_ip, current_user.id)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kata sandi saat ini tidak sesuai.",
        )

    if payload.current_password == payload.new_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kata sandi baru tidak boleh sama dengan kata sandi saat ini.",
        )

    _change_pw_rate_limiter.reset(client_ip, current_user.id)
    current_user.hashed_password = hash_password(payload.new_password)
    db.commit()
    db.refresh(current_user)
    new_token = create_access_token(current_user)
    _set_session_cookie(response, new_token)
    return {
        "status": "password_updated",
        "message": "Kata sandi berhasil diperbarui. Seluruh sesi perangkat lain telah dicabut.",
        "access_token": new_token,
        "token_type": "bearer",
    }

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    q: Optional[str] = Query(None, max_length=100, description="Pencarian nama, email, peran, atau jabatan pengguna"),
    skip: int = Query(0, ge=0, description="Jumlah data yang dilewati (offset pagination)"),
    limit: Optional[int] = Query(None, ge=1, le=200, description="Batas jumlah pengguna per halaman (maks 200)"),
    response: Response = None,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles(["admin"]))
):
    """Daftar seluruh akun pengguna terdaftar dengan pencarian (?q=) & pagination opsional (Khusus Admin Sistem)"""
    query = db.query(User)
    q_val = q.strip() if isinstance(q, str) else ""
    if q_val:
        pattern = f"%{q_val}%"
        query = query.filter(
            or_(
                User.full_name.ilike(pattern),
                User.email.ilike(pattern),
                User.role.ilike(pattern),
                User.current_title.ilike(pattern),
            )
        )
    total_count = query.count()
    if response is not None:
        response.headers["X-Total-Count"] = str(total_count)

    query = query.order_by(User.created_at.desc())
    skip_val = skip if isinstance(skip, int) and skip > 0 else 0
    limit_val = limit if isinstance(limit, int) else None
    if skip_val:
        query = query.offset(skip_val)
    if limit_val is not None:
        query = query.limit(limit_val)
    return query.all()

@router.post("/users", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def admin_create_user(
    payload: AdminCreateUserRequest,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles(["admin"])),
):
    """Membuat akun resmi baru dengan peran pilihan (employee / hrd / admin — Khusus Admin)"""
    email_clean = payload.email.strip().lower()
    existing = db.query(User).filter(User.email.ilike(email_clean)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Alamat email sudah terdaftar pada akun lain.",
        )

    default_titles = {
        "admin": "Administrator Sistem & Data",
        "hrd": "Manajer HRD & Pelatihan",
        "employee": "Kandidat / Karyawan",
    }

    new_user = User(
        id=f"usr_{uuid.uuid4().hex[:8]}",
        full_name=payload.full_name,
        email=email_clean,
        hashed_password=hash_password(payload.password),
        role=payload.role,
        current_title=payload.current_title or default_titles[payload.role],
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    record_audit_log(
        db,
        actor=_admin,
        action="CREATE",
        entity_type="user",
        entity_id=new_user.id,
        summary=f"Admin membuat akun '{new_user.email}' dengan peran '{new_user.role}'.",
        details={"email": new_user.email, "role": new_user.role},
    )
    return new_user

@router.patch("/users/{user_id}/role", response_model=UserResponse)
def admin_update_user_role(
    user_id: str,
    payload: AdminUpdateUserRoleRequest,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles(["admin"])),
):
    """Mengubah peran akun pengguna (Khusus Admin, dengan proteksi self-demotion & last-admin)"""
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Akun pengguna tidak ditemukan.")

    if target_user.id == admin_user.id and payload.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Anda tidak dapat menurunkan peran admin milik Anda sendiri.",
        )

    if target_user.role == "admin" and payload.role != "admin":
        admin_count = db.query(User).filter(User.role == "admin").count()
        if admin_count <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Tidak dapat menurunkan peran satu-satunya admin aktif di sistem.",
            )

    old_role = target_user.role
    target_user.role = payload.role
    db.commit()
    db.refresh(target_user)
    record_audit_log(
        db,
        actor=admin_user,
        action="ROLE_CHANGE",
        entity_type="user",
        entity_id=target_user.id,
        summary=f"Mengubah peran akun '{target_user.email}' dari '{old_role}' menjadi '{payload.role}'.",
        details={"email": target_user.email, "old_role": old_role, "new_role": payload.role},
    )
    return target_user

@router.delete("/users/{user_id}")
def admin_delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles(["admin"])),
):
    """Menghapus akun pengguna (Khusus Admin, tidak boleh menghapus diri sendiri / admin terakhir)"""
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Akun pengguna tidak ditemukan.")

    if target_user.id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Anda tidak dapat menghapus akun Anda sendiri.",
        )

    if target_user.role == "admin":
        admin_count = db.query(User).filter(User.role == "admin").count()
        if admin_count <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Tidak dapat menghapus satu-satunya akun admin di sistem.",
            )

    # Lepaskan referensi FK analysis_records.user_id & audit_logs.actor_id secara eksplisit agar aman terhadap SQLite FK ON
    detached_records = (
        db.query(AnalysisRecord)
        .filter(AnalysisRecord.user_id == user_id)
        .update({AnalysisRecord.user_id: None}, synchronize_session=False)
    )
    db.query(AuditLog).filter(AuditLog.actor_id == user_id).update(
        {AuditLog.actor_id: None}, synchronize_session=False
    )
    email = target_user.email
    deleted_role = target_user.role
    db.delete(target_user)
    db.commit()
    record_audit_log(
        db,
        actor=admin_user,
        action="DELETE",
        entity_type="user",
        entity_id=user_id,
        summary=f"Menghapus akun '{email}' (peran: {deleted_role}).",
        details={"email": email, "role": deleted_role, "detached_records": detached_records},
    )
    return {
        "status": "deleted",
        "id": user_id,
        "email": email,
        "detached_records": detached_records,
        "message": f"Akun '{email}' berhasil dihapus.",
    }
