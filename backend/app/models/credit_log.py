from sqlalchemy import Column, Integer, DateTime, ForeignKey, Enum, Text
from sqlalchemy.dialects.postgresql import UUID
import uuid
import datetime
from sqlalchemy.orm import relationship
from app.models.base import Base
from app.models.enums import CreditLogType

class CreditLog(Base):
    __tablename__ = "credit_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=False)
    transaction_id = Column(UUID(as_uuid=True), ForeignKey('transactions.id'), nullable=True)
    type = Column(Enum(CreditLogType), nullable=False)
    amount = Column(Integer, nullable=False)
    balance_after = Column(Integer, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="credit_logs")
    transaction = relationship("Transaction", back_populates="credit_logs")
