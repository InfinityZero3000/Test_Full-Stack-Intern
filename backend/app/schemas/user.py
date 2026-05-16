from pydantic import BaseModel, EmailStr
from typing import Optional
import uuid
from datetime import datetime
from app.models.enums import Role

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: uuid.UUID
    role: Role
    current_credits: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    id: Optional[str] = None
    role: Optional[Role] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str
