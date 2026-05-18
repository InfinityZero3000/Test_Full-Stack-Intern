from fastapi import APIRouter, Depends
from typing import Any
from app.api.permissions import RequiresFeature
from app.models.enums import FeatureCode
from app.models.user import User

router = APIRouter()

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
