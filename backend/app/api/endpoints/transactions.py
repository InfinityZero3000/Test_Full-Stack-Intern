from typing import Any, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_user, get_current_admin
from app.models.user import User
from app.models.transaction import Transaction
from app.schemas.credit import TransactionResponse

router = APIRouter()

@router.get("/me", response_model=List[TransactionResponse])
def get_my_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
) -> Any:
    """
    Get current user's transactions.
    """
    transactions = db.query(Transaction).filter(Transaction.user_id == current_user.id).order_by(Transaction.created_at.desc()).offset(skip).limit(limit).all()
    return transactions

@router.get("/admin", response_model=List[TransactionResponse], dependencies=[Depends(get_current_admin)])
def get_all_transactions(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
) -> Any:
    """
    Get all transactions (Admin only).
    """
    transactions = db.query(Transaction).order_by(Transaction.created_at.desc()).offset(skip).limit(limit).all()
    return transactions
