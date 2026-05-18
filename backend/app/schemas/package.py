from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List
import uuid
from datetime import datetime

class FeatureBase(BaseModel):
    code: str = Field(min_length=1)
    name: str = Field(min_length=1)
    description: Optional[str] = None
    category: str = Field(default="Core")
    icon: str = Field(default="Star")

class FeatureCreate(FeatureBase):
    pass

class FeatureResponse(FeatureBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class PackageBase(BaseModel):
    name: str = Field(min_length=1)
    description: Optional[str] = None
    price: float = Field(ge=0)
    credits: int = Field(gt=0)
    is_active: bool = True

class PackageCreate(PackageBase):
    feature_ids: List[uuid.UUID] = Field(default_factory=list)

class PackageUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1)
    description: Optional[str] = None
    price: Optional[float] = Field(default=None, ge=0)
    credits: Optional[int] = Field(default=None, gt=0)
    is_active: Optional[bool] = None
    feature_ids: Optional[List[uuid.UUID]] = None

class PackageResponse(PackageBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    features: List[FeatureResponse] = []

    model_config = ConfigDict(from_attributes=True)
