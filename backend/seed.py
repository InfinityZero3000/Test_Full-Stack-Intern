import logging
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine
from app.models.base import Base
from app.models.user import User, UserRole
from app.models.feature import Feature
from app.models.package import Package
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
        {"code": "BASIC_CHAT", "name": "Basic Chat", "description": "Access to basic chat features"},
        {"code": "IMAGE_GENERATION", "name": "Tạo hình ảnh", "description": "Access to AI image generation"},
        {"code": "AUTO_POST", "name": "Auto Post", "description": "Automated posting feature"},
        {"code": "ADVANCED_ANALYTICS", "name": "Advanced Analytics", "description": "Advanced data analytics dashboard"}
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
            "features": [feature_map["BASIC_CHAT"]]
        },
        {
            "name": "Creator",
            "description": "Gói sáng tạo với 500 credits và tạo hình ảnh",
            "price": 149000,
            "credits": 500,
            "features": [feature_map["BASIC_CHAT"], feature_map["IMAGE_GENERATION"]]
        },
        {
            "name": "Business",
            "description": "Gói doanh nghiệp mạnh mẽ với đầy đủ tính năng",
            "price": 399000,
            "credits": 2000,
            "features": [
                feature_map["BASIC_CHAT"], 
                feature_map["IMAGE_GENERATION"], 
                feature_map["AUTO_POST"], 
                feature_map["ADVANCED_ANALYTICS"]
            ]
        }
    ]

    for p_data in packages_data:
        features = p_data.pop("features")
        package = Package(**p_data)
        package.features.extend(features)
        db.add(package)
    
    db.commit()
    logger.info("Packages seeded.")

    # 3. Create Demo Users
    admin_user = User(
        email="admin@example.com",
        password_hash=get_password_hash("Admin@123"),
        full_name="Admin User",
        role=UserRole.ADMIN,
        current_credits=999999
    )
    
    demo_user = User(
        email="user@example.com",
        password_hash=get_password_hash("User@123"),
        full_name="Demo User",
        role=UserRole.USER,
        current_credits=0
    )

    db.add(admin_user)
    db.add(demo_user)
    db.commit()
    logger.info("Users seeded (admin@example.com and user@example.com).")

def main() -> None:
    logger.info("Creating initial data")
    # Set up tables if they don't exist yet
    Base.metadata.create_all(bind=engine)
    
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
