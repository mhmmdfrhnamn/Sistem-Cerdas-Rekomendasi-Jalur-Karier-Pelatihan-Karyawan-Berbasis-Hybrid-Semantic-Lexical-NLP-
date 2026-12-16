import re
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, field_validator

_EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")
_ALLOWED_ROLES = {"employee", "hrd", "admin"}


def _validate_email_value(v: str, with_example: bool = False) -> str:
    cleaned = (v or "").strip().lower()
    if not _EMAIL_REGEX.match(cleaned):
        msg = (
            "Format alamat email tidak valid (contoh: nama@domain.com)."
            if with_example
            else "Format alamat email tidak valid."
        )
        raise ValueError(msg)
    return cleaned


def _validate_full_name_value(v: str) -> str:
    cleaned = (v or "").strip()
    if len(cleaned) < 2 or len(cleaned) > 100:
        raise ValueError("Nama lengkap harus terdiri dari 2 hingga 100 karakter.")
    return cleaned


def _validate_strong_password(v: str) -> str:
    if not v or len(v) < 8:
        raise ValueError("Kata sandi minimal 8 karakter.")
    if len(v) > 128:
        raise ValueError("Kata sandi maksimal 128 karakter.")
    if not re.search(r"[A-Za-z]", v) or not re.search(r"[0-9]", v):
        raise ValueError("Kata sandi harus mengandung kombinasi huruf dan angka.")
    return v


def _validate_role_value(v: str) -> str:
    cleaned = (v or "").strip().lower()
    if cleaned not in _ALLOWED_ROLES:
        raise ValueError("Peran akun wajib salah satu dari: employee, hrd, atau admin.")
    return cleaned


class UserLoginRequest(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_login_email(cls, v: str) -> str:
        return _validate_email_value(v, with_example=False)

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
        return _validate_full_name_value(v)

    @field_validator("email")
    @classmethod
    def validate_register_email(cls, v: str) -> str:
        return _validate_email_value(v, with_example=True)

    @field_validator("password")
    @classmethod
    def validate_register_password(cls, v: str) -> str:
        return _validate_strong_password(v)

    @field_validator("current_title")
    @classmethod
    def validate_current_title(cls, v: Optional[str]) -> str:
        if v is None:
            return "Kandidat / Karyawan"
        cleaned = v.strip()
        if len(cleaned) > 100:
            raise ValueError("Jabatan saat ini maksimal 100 karakter.")
        return cleaned or "Kandidat / Karyawan"


class AdminCreateUserRequest(BaseModel):
    full_name: str
    email: str
    password: str
    role: str = "employee"
    current_title: Optional[str] = None

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, v: str) -> str:
        return _validate_full_name_value(v)

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        return _validate_email_value(v, with_example=True)

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        return _validate_strong_password(v)

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        return _validate_role_value(v)

    @field_validator("current_title")
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) > 100:
            raise ValueError("Jabatan saat ini maksimal 100 karakter.")
        return cleaned or None


class AdminUpdateUserRoleRequest(BaseModel):
    role: str

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        return _validate_role_value(v)


class UpdateProfileRequest(BaseModel):
    full_name: Optional[str] = None
    current_title: Optional[str] = None

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_full_name_value(v)

    @field_validator("current_title")
    @classmethod
    def validate_current_title(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) < 2 or len(cleaned) > 100:
            raise ValueError("Jabatan saat ini harus terdiri dari 2 hingga 100 karakter.")
        return cleaned


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

    @field_validator("current_password")
    @classmethod
    def validate_current_password(cls, v: str) -> str:
        if not v:
            raise ValueError("Kata sandi saat ini wajib diisi.")
        return v

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        return _validate_strong_password(v)


class DemoLoginRequest(BaseModel):
    role: str  # employee, hrd, admin


class UserResponse(BaseModel):
    id: str
    full_name: str
    email: str
    role: str
    current_title: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
