from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UserLoginRequest(BaseModel):
    email: str
    password: str

class UserRegisterRequest(BaseModel):
    full_name: str
    email: str
    password: str
    role: Optional[str] = "employee"  # employee, hrd, admin
    current_title: Optional[str] = "Kandidat / Karyawan"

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
