from sqlalchemy import Column, String, DateTime, Text, Uuid
import uuid
from sqlalchemy.orm import relationship
from app.core.time import utc_now
from app.models.base import Base

class Feature(Base):
    __tablename__ = "features"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    code = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, default="Core", nullable=False)
    icon = Column(String, default="star", nullable=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    package_features = relationship("PackageFeature", back_populates="feature")
    user_features = relationship("UserFeature", back_populates="feature")
