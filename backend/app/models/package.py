from sqlalchemy import Column, String, Integer, DateTime, Boolean, DECIMAL, Text, Uuid
import uuid
from sqlalchemy.orm import relationship
from app.core.time import utc_now
from app.models.base import Base

class Package(Base):
    __tablename__ = "packages"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    price = Column(DECIMAL, nullable=False)
    credits = Column(Integer, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    package_features = relationship("PackageFeature", back_populates="package")
    transactions = relationship("Transaction", back_populates="package")

    @property
    def features(self):
        return [package_feature.feature for package_feature in self.package_features]
