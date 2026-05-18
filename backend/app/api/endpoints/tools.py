from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Any
from app.api.deps import get_current_user
from app.api.permissions import RequiresFeature
from app.core.database import get_db
from app.models.enums import FeatureCode
from app.models.feature import Feature
from app.models.user import User
from app.schemas.package import FeatureResponse

router = APIRouter()


@router.get("/catalog", response_model=list[FeatureResponse])
def read_tool_catalog(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    return db.query(Feature).order_by(Feature.created_at.asc()).all()

@router.post("/basic-chat")
def mock_basic_chat(current_user: User = Depends(RequiresFeature(FeatureCode.BASIC_CHAT))) -> Any:
    return {"message": "Basic Chat accessed successfully."}

@router.post("/generate-image")
def mock_generate_image(current_user: User = Depends(RequiresFeature(FeatureCode.IMAGE_GENERATION))) -> Any:
    return {"message": "Image Generation accessed successfully."}

@router.post("/auto-post")
def mock_auto_post(current_user: User = Depends(RequiresFeature(FeatureCode.AUTO_POST))) -> Any:
    return {"message": "Auto Post accessed successfully."}

@router.get("/analytics")
def mock_analytics(current_user: User = Depends(RequiresFeature(FeatureCode.ADVANCED_ANALYTICS))) -> Any:
    return {"message": "Advanced Analytics accessed successfully."}
