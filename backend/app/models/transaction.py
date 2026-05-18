from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, DECIMAL, Enum, Uuid
import uuid
from sqlalchemy.orm import relationship
from app.core.time import utc_now
from app.models.base import Base
from app.models.enums import TransactionStatus

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid(as_uuid=True), ForeignKey('users.id'), nullable=False, index=True)
    package_id = Column(Uuid(as_uuid=True), ForeignKey('packages.id'), nullable=False, index=True)
    package_name = Column(String, nullable=False)  # Snapshot of the package name
    amount = Column(DECIMAL, nullable=False)       # Snapshot of the package price
    credits = Column(Integer, nullable=False)      # Snapshot of the package credits
    status = Column(Enum(TransactionStatus), default=TransactionStatus.PENDING, nullable=False)
    payment_method = Column(String, default="MOCK_PAYMENT", nullable=False)
    payment_ref = Column(String, nullable=True)
    idempotency_key = Column(String, unique=True, index=True, nullable=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="transactions")
    package = relationship("Package", back_populates="transactions")
    credit_logs = relationship("CreditLog", back_populates="transaction")
