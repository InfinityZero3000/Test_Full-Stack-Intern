from sqlalchemy import Column, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
import datetime
from sqlalchemy.orm import relationship
from app.models.base import Base

class PackageFeature(Base):
    __tablename__ = "package_features"
    __table_args__ = (UniqueConstraint('package_id', 'feature_id', name='uq_package_feature'),)

    package_id = Column(UUID(as_uuid=True), ForeignKey('packages.id'), primary_key=True)
    feature_id = Column(UUID(as_uuid=True), ForeignKey('features.id'), primary_key=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    package = relationship("Package", back_populates="package_features")
    feature = relationship("Feature", back_populates="package_features")
