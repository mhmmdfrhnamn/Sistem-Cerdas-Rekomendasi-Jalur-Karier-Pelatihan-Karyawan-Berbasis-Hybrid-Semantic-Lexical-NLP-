import re
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, field_validator

_ID_REGEX = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


def _validate_text(value: str, label: str, min_len: int, max_len: int) -> str:
    cleaned = value.strip()
    if len(cleaned) < min_len:
        raise ValueError(f"{label} wajib diisi minimal {min_len} karakter.")
    if len(cleaned) > max_len:
        raise ValueError(f"{label} maksimal {max_len} karakter.")
    return cleaned


def _validate_skills_list(values: List[str]) -> List[str]:
    if len(values) > 50:
        raise ValueError("Daftar keahlian jabatan maksimal 50 item.")
    cleaned = []
    for item in values:
        s = item.strip()
        if not s:
            continue
        if len(s) > 80:
            raise ValueError("Setiap nama keahlian maksimal 80 karakter.")
        cleaned.append(s)
    if not cleaned:
        raise ValueError("Daftar keahlian wajib (required_skills) minimal berisi 1 keahlian.")
    return cleaned


class JobRoleBase(BaseModel):
    title: str
    division: str
    career_level: str
    description: str
    required_skills: List[str]
    is_active: bool = True


class JobRoleCreate(JobRoleBase):
    id: Optional[str] = None

    @field_validator("id")
    @classmethod
    def validate_id(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if not cleaned:
            return None
        if not _ID_REGEX.match(cleaned):
            raise ValueError("ID jabatan hanya boleh berisi huruf, angka, '_' atau '-' (maks 64 karakter).")
        return cleaned

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: str) -> str:
        return _validate_text(v, "Nama jabatan", 2, 120)

    @field_validator("division")
    @classmethod
    def validate_division(cls, v: str) -> str:
        return _validate_text(v, "Divisi", 2, 80)

    @field_validator("career_level")
    @classmethod
    def validate_career_level(cls, v: str) -> str:
        return _validate_text(v, "Level karir", 2, 50)

    @field_validator("description")
    @classmethod
    def validate_description(cls, v: str) -> str:
        return _validate_text(v, "Deskripsi jabatan", 3, 2000)

    @field_validator("required_skills")
    @classmethod
    def validate_required_skills(cls, v: List[str]) -> List[str]:
        return _validate_skills_list(v)


class JobRoleUpdate(BaseModel):
    title: Optional[str] = None
    division: Optional[str] = None
    career_level: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[List[str]] = None
    is_active: Optional[bool] = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_text(v, "Nama jabatan", 2, 120)

    @field_validator("division")
    @classmethod
    def validate_division(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_text(v, "Divisi", 2, 80)

    @field_validator("career_level")
    @classmethod
    def validate_career_level(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_text(v, "Level karir", 2, 50)

    @field_validator("description")
    @classmethod
    def validate_description(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_text(v, "Deskripsi jabatan", 3, 2000)

    @field_validator("required_skills")
    @classmethod
    def validate_required_skills(cls, v: Optional[List[str]]) -> Optional[List[str]]:
        return None if v is None else _validate_skills_list(v)


class JobRoleResponse(JobRoleBase):
    id: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
