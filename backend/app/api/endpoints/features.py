from typing import Any, List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin
from app.core.database import get_db
from app.models.feature import Feature
from app.schemas.package import FeatureCreate, FeatureResponse

router = APIRouter()


@router.get("/", response_model=List[FeatureResponse], dependencies=[Depends(get_current_admin)])
def read_features(db: Session = Depends(get_db)) -> Any:
    return db.query(Feature).order_by(Feature.created_at.asc()).all()


@router.post("/", response_model=FeatureResponse, dependencies=[Depends(get_current_admin)])
def create_feature(feature_in: FeatureCreate, db: Session = Depends(get_db)) -> Any:
    existing_feature = db.query(Feature).filter(Feature.code == feature_in.code).first()
    if existing_feature:
        raise HTTPException(status_code=409, detail="Feature code already exists")

    feature = Feature(**feature_in.model_dump())
    db.add(feature)
    db.commit()
    db.refresh(feature)
    return feature


@router.patch("/{feature_id}", response_model=FeatureResponse, dependencies=[Depends(get_current_admin)])
def update_feature(feature_id: str, feature_in: FeatureCreate, db: Session = Depends(get_db)) -> Any:
    feature = db.query(Feature).filter(Feature.id == UUID(feature_id)).first()
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")

    conflicting_feature = (
        db.query(Feature)
        .filter(Feature.code == feature_in.code, Feature.id != feature.id)
        .first()
    )
    if conflicting_feature:
        raise HTTPException(status_code=409, detail="Feature code already exists")

    for field, value in feature_in.model_dump().items():
        setattr(feature, field, value)

    db.commit()
    db.refresh(feature)
    return feature

@router.delete("/{feature_id}", dependencies=[Depends(get_current_admin)])
def delete_feature(feature_id: str, db: Session = Depends(get_db)) -> Any:
    feature = db.query(Feature).filter(Feature.id == UUID(feature_id)).first()
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")

    db.delete(feature)
    db.commit()
    return {"message": "Feature deleted successfully"}
