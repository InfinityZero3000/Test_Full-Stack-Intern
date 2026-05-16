from sqlalchemy import Column, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
import datetime
from sqlalchemy.orm import relationship
from app.models.base import Base

class UserFeature(Base):
    __tablename__ = "user_features"
    __table_args__ = (UniqueConstraint('user_id', 'feature_id', name='uq_user_feature'),)

    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), primary_key=True)
    feature_id = Column(UUID(as_uuid=True), ForeignKey('features.id'), primary_key=True)
    unlocked_by_package_id = Column(UUID(as_uuid=True), ForeignKey('packages.id'), nullable=False)
    unlocked_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="features")
    feature = relationship("Feature", back_populates="user_features")
    package = relationship("Package")
