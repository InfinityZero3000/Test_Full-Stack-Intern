from pydantic import BaseModel
from typing import Optional, List
import uuid
from datetime import datetime

class FeatureBase(BaseModel):
    code: str
    name: str
    description: Optional[str] = None

class FeatureCreate(FeatureBase):
    pass

class FeatureResponse(FeatureBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class PackageBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    credits: int
    is_active: bool = True

class PackageCreate(PackageBase):
    feature_ids: List[uuid.UUID] = []

class PackageUpdate(PackageBase):
    name: Optional[str] = None
    price: Optional[float] = None
    credits: Optional[int] = None
    is_active: Optional[bool] = None
    feature_ids: Optional[List[uuid.UUID]] = None

class PackageResponse(PackageBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    features: List[FeatureResponse] = []

    class Config:
        from_attributes = True
