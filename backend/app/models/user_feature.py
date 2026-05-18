from sqlalchemy import Column, DateTime, ForeignKey, UniqueConstraint, Uuid
from sqlalchemy.orm import relationship
from app.core.time import utc_now
from app.models.base import Base

class UserFeature(Base):
    __tablename__ = "user_features"
    __table_args__ = (UniqueConstraint('user_id', 'feature_id', name='uq_user_feature'),)

    user_id = Column(Uuid(as_uuid=True), ForeignKey('users.id'), primary_key=True, index=True)
    feature_id = Column(Uuid(as_uuid=True), ForeignKey('features.id'), primary_key=True, index=True)
    unlocked_by_package_id = Column(Uuid(as_uuid=True), ForeignKey('packages.id'), nullable=False, index=True)
    unlocked_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="features")
    feature = relationship("Feature", back_populates="user_features")
    package = relationship("Package")
