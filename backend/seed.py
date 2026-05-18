import logging
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.user import User
from app.models.enums import FeatureCode, Role
from app.models.feature import Feature
from app.models.package import Package
from app.models.package_feature import PackageFeature
from app.core.security import get_password_hash

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def seed_data(db: Session) -> None:
    # Check if we already have users to prevent double seeding
    if db.query(User).first():
        logger.info("Database is already seeded.")
        return

    logger.info("Seeding initial data...")

    # 1. Create Features
    features_data = [
        {"code": FeatureCode.BASIC_CHAT.value, "name": "Basic Chat", "description": "Access to basic chat features"},
        {"code": FeatureCode.IMAGE_GENERATION.value, "name": "Tạo hình ảnh", "description": "Access to AI image generation"},
        {"code": FeatureCode.AUTO_POST.value, "name": "Auto Post", "description": "Automated posting feature"},
        {"code": FeatureCode.ADVANCED_ANALYTICS.value, "name": "Advanced Analytics", "description": "Advanced data analytics dashboard"}
    ]
    
    db_features = []
    for f in features_data:
        feature = Feature(**f)
        db.add(feature)
        db_features.append(feature)
    
    db.commit()
    logger.info("Features seeded.")

    # 2. Create Packages & Link them to features
    feature_map = {f.code: f for f in db_features}

    packages_data = [
        {
            "name": "Starter",
            "description": "Gói cơ bản với 100 credits",
            "price": 49000,
            "credits": 100,
            "features": [feature_map[FeatureCode.BASIC_CHAT.value]]
        },
        {
            "name": "Creator",
            "description": "Gói sáng tạo với 500 credits và tạo hình ảnh",
            "price": 149000,
            "credits": 500,
            "features": [
                feature_map[FeatureCode.BASIC_CHAT.value],
                feature_map[FeatureCode.IMAGE_GENERATION.value],
            ]
        },
        {
            "name": "Business",
            "description": "Gói doanh nghiệp mạnh mẽ với đầy đủ tính năng",
            "price": 399000,
            "credits": 2000,
            "features": [
                feature_map[FeatureCode.BASIC_CHAT.value],
                feature_map[FeatureCode.IMAGE_GENERATION.value],
                feature_map[FeatureCode.AUTO_POST.value],
                feature_map[FeatureCode.ADVANCED_ANALYTICS.value],
            ]
        }
    ]

    for p_data in packages_data:
        features = p_data.pop("features")
        package = Package(**p_data)
        for feature in features:
            package.package_features.append(PackageFeature(feature=feature))
        db.add(package)
    
    db.commit()
    logger.info("Packages seeded.")

    # 3. Create Demo Users
    admin_user = User(
        email="admin@example.com",
        password_hash=get_password_hash("Admin@123"),
        full_name="Admin User",
        role=Role.ADMIN,
        current_credits=999999
    )
    
    demo_user = User(
        email="user@example.com",
        password_hash=get_password_hash("User@123"),
        full_name="Demo User",
        role=Role.USER,
        current_credits=0
    )

    db.add(admin_user)
    db.add(demo_user)
    db.commit()
    logger.info("Users seeded (admin@example.com and user@example.com).")

def main() -> None:
    logger.info("Creating initial data")
    db = SessionLocal()
    try:
        seed_data(db)
    except Exception as e:
        logger.error(f"Error seeding data: {e}")
    finally:
        db.close()
    logger.info("Initial data created")

if __name__ == "__main__":
    main()
