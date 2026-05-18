from fastapi import Request, HTTPException, status, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.enums import FeatureCode

class RequiresFeature:
    def __init__(self, feature_code: FeatureCode):
        self.feature_code = feature_code

    def __call__(self, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
        # Check if the user has the feature
        has_feature = any(
            user_feature.feature.code == self.feature_code.value
            for user_feature in current_user.features
        )
        
        if not has_feature:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"You do not have access to this feature. Required feature: {self.feature_code.value}"
            )
        
        return current_user
