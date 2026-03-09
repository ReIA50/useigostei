from pydantic import BaseModel, EmailStr
from typing import Optional


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    user_id: str
    email: str
    role: str
    partner_id: Optional[str] = None
    name: str


class SessionUser(BaseModel):
    user_id: str
    email: str
    role: str
    partner_id: Optional[str] = None
    name: str
