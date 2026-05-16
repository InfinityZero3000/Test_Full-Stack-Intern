from typing import Any, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.credit_log import CreditLog
from app.schemas.credit import PurchaseRequest, PurchaseResponse, CreditLogResponse
from app.services.credit_service import CreditService

router = APIRouter()

@router.post("/purchase", response_model=PurchaseResponse)
def purchase_credits(
    request: PurchaseRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Purchase credits using mock payment.
    """
    return CreditService.purchase_package(db=db, user=current_user, request=request)

@router.get("/balance")
def get_balance(current_user: User = Depends(get_current_user)) -> Any:
    """
    Get current credit balance limit.
    """
    return {"current_credits": current_user.current_credits}

@router.get("/logs", response_model=List[CreditLogResponse])
def get_credit_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100
) -> Any:
    """
    Retrieve credit logs for the current user.
    """
    logs = db.query(CreditLog).filter(CreditLog.user_id == current_user.id).order_by(CreditLog.created_at.desc()).offset(skip).limit(limit).all()
    return logs
