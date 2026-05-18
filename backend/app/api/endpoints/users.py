from typing import Any

from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.user import UserCreditsResponse, UserFeaturesResponse, UserResponse

router = APIRouter()


@router.get("/me", response_model=UserResponse)
def read_user_profile(current_user: User = Depends(get_current_user)) -> Any:
    return current_user


@router.get("/me/credits", response_model=UserCreditsResponse)
def read_user_credits(current_user: User = Depends(get_current_user)) -> Any:
    return {"current_credits": current_user.current_credits}


@router.get("/me/features", response_model=UserFeaturesResponse)
def read_user_features(current_user: User = Depends(get_current_user)) -> Any:
    return {"features": [user_feature.feature for user_feature in current_user.features]}
