from pydantic import BaseModel, ConfigDict
from typing import Optional, List
import uuid
from datetime import datetime
from app.models.enums import TransactionStatus, CreditLogType

class TransactionBase(BaseModel):
    package_id: uuid.UUID
    package_name: str
    amount: float
    credits: int
    status: TransactionStatus
    payment_method: str
    payment_ref: Optional[str] = None
    idempotency_key: str

class TransactionResponse(TransactionBase):
    id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class PurchaseRequest(BaseModel):
    packageId: uuid.UUID
    idempotencyKey: str

class PurchaseResponse(BaseModel):
    transactionId: uuid.UUID
    status: TransactionStatus
    creditsAdded: int
    currentCredits: int
    unlockedFeatures: List[str]

class CreditLogResponse(BaseModel):
    id: uuid.UUID
    transaction_id: Optional[uuid.UUID] = None
    type: CreditLogType
    amount: int
    balance_after: int
    description: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
