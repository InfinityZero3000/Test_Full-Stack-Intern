from sqlalchemy import Column, String, Integer, DateTime, Enum, Boolean
from sqlalchemy.dialects.postgresql import UUID
import uuid
import datetime
from sqlalchemy.orm import relationship
from app.models.base import Base
from app.models.enums import Role

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    role = Column(Enum(Role), default=Role.USER, nullable=False)
    current_credits = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    transactions = relationship("Transaction", back_populates="user")
    credit_logs = relationship("CreditLog", back_populates="user")
    features = relationship("UserFeature", back_populates="user")
