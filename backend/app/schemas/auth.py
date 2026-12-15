import re
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, field_validator

_EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")


class UserLoginRequest(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_login_email(cls, v: str) -> str:
        cleaned = (v or "").strip().lower()
        if not _EMAIL_REGEX.match(cleaned):
            raise ValueError("Format alamat email tidak valid.")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_login_password(cls, v: str) -> str:
        if not v:
            raise ValueError("Kata sandi tidak boleh kosong.")
        return v


class UserRegisterRequest(BaseModel):
    full_name: str
    email: str
    password: str
    role: Optional[str] = "employee"  # Dikunci di server sebagai 'employee' pada registrasi publik
    current_title: Optional[str] = "Kandidat / Karyawan"

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, v: str) -> str:
        cleaned = (v or "").strip()
        if len(cleaned) < 2 or len(cleaned) > 100:
            raise ValueError("Nama lengkap harus terdiri dari 2 hingga 100 karakter.")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_register_email(cls, v: str) -> str:
        cleaned = (v or "").strip().lower()
        if not _EMAIL_REGEX.match(cleaned):
            raise ValueError("Format alamat email tidak valid (contoh: nama@domain.com).")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_register_password(cls, v: str) -> str:
        if not v or len(v) < 8:
            raise ValueError("Kata sandi minimal 8 karakter.")
        if len(v) > 128:
            raise ValueError("Kata sandi maksimal 128 karakter.")
        if not re.search(r"[A-Za-z]", v) or not re.search(r"[0-9]", v):
            raise ValueError("Kata sandi harus mengandung kombinasi huruf dan angka.")
        return v

    @field_validator("current_title")
    @classmethod
    def validate_current_title(cls, v: Optional[str]) -> str:
        if v is None:
            return "Kandidat / Karyawan"
        cleaned = v.strip()
        if len(cleaned) > 100:
            raise ValueError("Jabatan saat ini maksimal 100 karakter.")
        return cleaned or "Kandidat / Karyawan"


class DemoLoginRequest(BaseModel):
    role: str  # employee, hrd, admin


class UserResponse(BaseModel):
    id: str
    full_name: str
    email: str
    role: str
    current_title: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
