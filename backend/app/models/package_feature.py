from sqlalchemy import Column, DateTime, ForeignKey, UniqueConstraint, Uuid
from sqlalchemy.orm import relationship
from app.core.time import utc_now
from app.models.base import Base

class PackageFeature(Base):
    __tablename__ = "package_features"
    __table_args__ = (UniqueConstraint('package_id', 'feature_id', name='uq_package_feature'),)

    package_id = Column(Uuid(as_uuid=True), ForeignKey('packages.id'), primary_key=True, index=True)
    feature_id = Column(Uuid(as_uuid=True), ForeignKey('features.id'), primary_key=True, index=True)
    created_at = Column(DateTime, default=utc_now)

    package = relationship("Package", back_populates="package_features")
    feature = relationship("Feature", back_populates="package_features")
