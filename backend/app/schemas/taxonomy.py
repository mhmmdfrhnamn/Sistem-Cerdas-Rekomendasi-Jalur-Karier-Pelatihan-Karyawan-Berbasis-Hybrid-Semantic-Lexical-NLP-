import re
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


def _validate_aliases(values: List[str]) -> List[str]:
    if len(values) > 50:
        raise ValueError("Daftar sinonim/alias maksimal 50 item.")
    cleaned = []
    for item in values:
        s = item.strip()
        if not s:
            continue
        if len(s) > 80:
            raise ValueError("Setiap sinonim/alias maksimal 80 karakter.")
        cleaned.append(s)
    return cleaned


class SkillTaxonomyBase(BaseModel):
    canonical_name: str
    aliases: List[str]
    category: str


class SkillTaxonomyCreate(SkillTaxonomyBase):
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
            raise ValueError("ID taksonomi hanya boleh berisi huruf, angka, '_' atau '-' (maks 64 karakter).")
        return cleaned

    @field_validator("canonical_name")
    @classmethod
    def validate_canonical_name(cls, v: str) -> str:
        return _validate_text(v, "Nama keahlian kanonikal", 1, 80)

    @field_validator("category")
    @classmethod
    def validate_category(cls, v: str) -> str:
        return _validate_text(v, "Kategori keahlian", 2, 80)

    @field_validator("aliases")
    @classmethod
    def validate_aliases(cls, v: List[str]) -> List[str]:
        return _validate_aliases(v)


class SkillTaxonomyUpdate(BaseModel):
    canonical_name: Optional[str] = None
    aliases: Optional[List[str]] = None
    category: Optional[str] = None

    @field_validator("canonical_name")
    @classmethod
    def validate_canonical_name(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_text(v, "Nama keahlian kanonikal", 1, 80)

    @field_validator("category")
    @classmethod
    def validate_category(cls, v: Optional[str]) -> Optional[str]:
        return None if v is None else _validate_text(v, "Kategori keahlian", 2, 80)

    @field_validator("aliases")
    @classmethod
    def validate_aliases(cls, v: Optional[List[str]]) -> Optional[List[str]]:
        return None if v is None else _validate_aliases(v)


class SkillTaxonomyResponse(SkillTaxonomyBase):
    id: str

    model_config = ConfigDict(from_attributes=True)
