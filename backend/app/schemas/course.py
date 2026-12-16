import re
from typing import Optional
from urllib.parse import urlparse
from pydantic import BaseModel, ConfigDict, field_validator

_ID_REGEX = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


def _validate_non_empty(value: str, label: str, min_len: int = 1, max_len: int = 200) -> str:
    cleaned = value.strip()
    if len(cleaned) < min_len:
        raise ValueError(f"{label} wajib diisi minimal {min_len} karakter.")
    if len(cleaned) > max_len:
        raise ValueError(f"{label} maksimal {max_len} karakter.")
    return cleaned


def _validate_http_url(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("URL kursus tidak boleh kosong.")
    if len(cleaned) > 500:
        raise ValueError("URL kursus maksimal 500 karakter.")
    parsed = urlparse(cleaned)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("URL kursus wajib menggunakan protokol http:// atau https:// yang valid.")
    return cleaned


class CourseBase(BaseModel):
    title: str
    platform: str
    target_skill: str
    level: str
    duration_hours: int
    course_url: str
    is_free: bool = True
    rating: float = 4.8


class CourseCreate(CourseBase):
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
            raise ValueError("ID kursus hanya boleh berisi huruf, angka, '_' atau '-' (maks 64 karakter).")
        return cleaned

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: str) -> str:
        return _validate_non_empty(v, "Judul kursus", min_len=2, max_len=200)

    @field_validator("platform")
    @classmethod
    def validate_platform(cls, v: str) -> str:
        return _validate_non_empty(v, "Platform kursus", min_len=2, max_len=100)

    @field_validator("target_skill")
    @classmethod
    def validate_target_skill(cls, v: str) -> str:
        return _validate_non_empty(v, "Target keahlian", min_len=1, max_len=100)

    @field_validator("level")
    @classmethod
    def validate_level(cls, v: str) -> str:
        return _validate_non_empty(v, "Level kursus", min_len=2, max_len=50)

    @field_validator("duration_hours")
    @classmethod
    def validate_duration(cls, v: int) -> int:
        if v < 1 or v > 1000:
            raise ValueError("Durasi kursus harus antara 1 hingga 1000 jam.")
        return v

    @field_validator("rating")
    @classmethod
    def validate_rating(cls, v: float) -> float:
        if v < 0.0 or v > 5.0:
            raise ValueError("Rating kursus harus antara 0.0 hingga 5.0.")
        return round(v, 2)

    @field_validator("course_url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        return _validate_http_url(v)


class CourseUpdate(BaseModel):
    title: Optional[str] = None
    platform: Optional[str] = None
    target_skill: Optional[str] = None
    level: Optional[str] = None
    duration_hours: Optional[int] = None
    course_url: Optional[str] = None
    is_free: Optional[bool] = None
    rating: Optional[float] = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_non_empty(v, "Judul kursus", min_len=2, max_len=200)

    @field_validator("platform")
    @classmethod
    def validate_platform(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_non_empty(v, "Platform kursus", min_len=2, max_len=100)

    @field_validator("target_skill")
    @classmethod
    def validate_target_skill(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_non_empty(v, "Target keahlian", min_len=1, max_len=100)

    @field_validator("level")
    @classmethod
    def validate_level(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_non_empty(v, "Level kursus", min_len=2, max_len=50)

    @field_validator("duration_hours")
    @classmethod
    def validate_duration(cls, v: Optional[int]) -> Optional[int]:
        if v is None:
            return None
        if v < 1 or v > 1000:
            raise ValueError("Durasi kursus harus antara 1 hingga 1000 jam.")
        return v

    @field_validator("rating")
    @classmethod
    def validate_rating(cls, v: Optional[float]) -> Optional[float]:
        if v is None:
            return None
        if v < 0.0 or v > 5.0:
            raise ValueError("Rating kursus harus antara 0.0 hingga 5.0.")
        return round(v, 2)

    @field_validator("course_url")
    @classmethod
    def validate_url(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_http_url(v)


class CourseResponse(CourseBase):
    id: str

    model_config = ConfigDict(from_attributes=True)
