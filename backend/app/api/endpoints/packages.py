from typing import Any, List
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

@router.post("/", response_model=PackageResponse, dependencies=[Depends(get_current_admin)])
def create_package(package_in: PackageCreate, db: Session = Depends(get_db)) -> Any:
    """
    Create new package (Admin only).
    """
    if package_in.price < 0 or package_in.credits <= 0:
        raise HTTPException(status_code=400, detail="Invalid price or credits")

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

@router.delete("/{package_id}", dependencies=[Depends(get_current_admin)])
def disable_package(package_id: str, db: Session = Depends(get_db)) -> Any:
    """
    Disable a package (Soft delete).
    """
    package = db.query(Package).filter(Package.id == package_id).first()
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
    package.is_active = False
    db.commit()
    return {"message": "Package disabled successfully"}
