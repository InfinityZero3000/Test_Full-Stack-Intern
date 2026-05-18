from typing import Any, List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.package import Package
from app.models.feature import Feature
from app.models.package_feature import PackageFeature
from app.schemas.package import PackageResponse, PackageCreate, PackageUpdate
from app.api.deps import get_current_admin

router = APIRouter()

@router.get("/", response_model=List[PackageResponse])
def read_packages(db: Session = Depends(get_db), skip: int = 0, limit: int = 100) -> Any:
    """
    Retrieve active packages.
    """
    packages = db.query(Package).filter(Package.is_active == True).offset(skip).limit(limit).all()
    return packages


@router.get("/admin", response_model=List[PackageResponse], dependencies=[Depends(get_current_admin)])
def read_all_packages(db: Session = Depends(get_db), skip: int = 0, limit: int = 100) -> Any:
    """
    Retrieve active and inactive packages for admins.
    """
    return db.query(Package).order_by(Package.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/{package_id}", response_model=PackageResponse)
def read_package(package_id: str, db: Session = Depends(get_db)) -> Any:
    package = db.query(Package).filter(Package.id == UUID(package_id), Package.is_active == True).first()
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
    return package

@router.post("/", response_model=PackageResponse, dependencies=[Depends(get_current_admin)])
def create_package(package_in: PackageCreate, db: Session = Depends(get_db)) -> Any:
    """
    Create new package (Admin only).
    """
    db_package = Package(
        name=package_in.name,
        description=package_in.description,
        price=package_in.price,
        credits=package_in.credits,
        is_active=package_in.is_active
    )
    db.add(db_package)
    db.flush()

    for feature_id in package_in.feature_ids:
        feature = db.query(Feature).filter(Feature.id == feature_id).first()
        if not feature:
            db.rollback()
            raise HTTPException(status_code=400, detail=f"Feature ID {feature_id} not found")
        
        pf = PackageFeature(package_id=db_package.id, feature_id=feature_id)
        db.add(pf)
    
    db.commit()
    db.refresh(db_package)
    return db_package


@router.patch("/{package_id}", response_model=PackageResponse, dependencies=[Depends(get_current_admin)])
def update_package(package_id: str, package_in: PackageUpdate, db: Session = Depends(get_db)) -> Any:
    package = db.query(Package).filter(Package.id == UUID(package_id)).first()
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")

    update_data = package_in.model_dump(exclude_unset=True)
    feature_ids = update_data.pop("feature_ids", None)

    for field, value in update_data.items():
        setattr(package, field, value)

    if feature_ids is not None:
        features = db.query(Feature).filter(Feature.id.in_(feature_ids)).all()
        if len(features) != len(feature_ids):
            raise HTTPException(status_code=400, detail="One or more feature IDs were not found")
        db.query(PackageFeature).filter(PackageFeature.package_id == package.id).delete()
        for feature in features:
            db.add(PackageFeature(package_id=package.id, feature_id=feature.id))

    db.commit()
    db.refresh(package)
    return package

@router.delete("/{package_id}", dependencies=[Depends(get_current_admin)])
def disable_package(package_id: str, db: Session = Depends(get_db)) -> Any:
    """
    Disable a package (Soft delete).
    """
    package = db.query(Package).filter(Package.id == UUID(package_id)).first()
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
    package.is_active = False
    db.commit()
    return {"message": "Package disabled successfully"}
