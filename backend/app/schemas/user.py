from pydantic import BaseModel, ConfigDict, EmailStr, Field
from typing import List, Optional
import uuid
from datetime import datetime
from app.models.enums import Role
from app.schemas.package import FeatureResponse

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str = Field(min_length=8)

class UserResponse(UserBase):
    id: uuid.UUID
    role: Role
    current_credits: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    id: Optional[str] = None
    role: Optional[Role] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserCreditsResponse(BaseModel):
    current_credits: int

class UserFeaturesResponse(BaseModel):
    features: List[FeatureResponse]


class DemoAccountResponse(BaseModel):
    label: str
    email: EmailStr
    password: str
