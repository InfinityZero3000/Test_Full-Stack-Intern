import logging
from datetime import timedelta

from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.core.time import utc_now
from app.models.credit_log import CreditLog
from app.models.user import User
from app.models.enums import CreditLogType, FeatureCode, Role, TransactionStatus
from app.models.feature import Feature
from app.models.package import Package
from app.models.package_feature import PackageFeature
from app.models.transaction import Transaction
from app.models.user_feature import UserFeature
from app.core.security import get_password_hash

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DEMO_ACCOUNTS = [
    {"label": "Standard user", "email": "user@example.com", "password": "User@123", "full_name": "Demo User", "role": Role.USER},
    {"label": "Administrator", "email": "admin@example.com", "password": "Admin@123", "full_name": "Admin User", "role": Role.ADMIN},
]


def seed_demo_history(db: Session) -> None:
    demo_user = db.query(User).filter(User.email == "user@example.com").first()
    packages = db.query(Package).filter(Package.name.in_(["Starter", "Creator", "Business"])).all()
    package_map = {package.name: package for package in packages}
    if not demo_user or set(package_map) != {"Starter", "Creator", "Business"}:
        return
    if db.query(Transaction).filter(Transaction.idempotency_key.like("seed-%")).first():
        return

    now = utc_now()
    transactions = [
        Transaction(
            user_id=demo_user.id,
            package_id=package_map["Starter"].id,
            package_name="Starter",
            amount=package_map["Starter"].price,
            credits=package_map["Starter"].credits,
            status=TransactionStatus.SUCCESS,
            payment_method="MOCK_PAYMENT",
            payment_ref="MOCK_TXN_STARTER",
            idempotency_key="seed-starter-success",
            created_at=now - timedelta(days=12),
            updated_at=now - timedelta(days=12),
        ),
        Transaction(
            user_id=demo_user.id,
            package_id=package_map["Creator"].id,
            package_name="Creator",
            amount=package_map["Creator"].price,
            credits=package_map["Creator"].credits,
            status=TransactionStatus.FAILED,
            payment_method="MOCK_PAYMENT",
            payment_ref="MOCK_TXN_CREATOR_FAILED",
            idempotency_key="seed-creator-failed",
            created_at=now - timedelta(days=8),
            updated_at=now - timedelta(days=8),
        ),
        Transaction(
            user_id=demo_user.id,
            package_id=package_map["Business"].id,
            package_name="Business",
            amount=package_map["Business"].price,
            credits=package_map["Business"].credits,
            status=TransactionStatus.SUCCESS,
            payment_method="MOCK_PAYMENT",
            payment_ref="MOCK_TXN_BUSINESS",
            idempotency_key="seed-business-success",
            created_at=now - timedelta(days=3),
            updated_at=now - timedelta(days=3),
        ),
        Transaction(
            user_id=demo_user.id,
            package_id=package_map["Creator"].id,
            package_name="Creator",
            amount=package_map["Creator"].price,
            credits=package_map["Creator"].credits,
            status=TransactionStatus.PENDING,
            payment_method="MOCK_PAYMENT",
            payment_ref=None,
            idempotency_key="seed-creator-pending",
            created_at=now - timedelta(hours=10),
            updated_at=now - timedelta(hours=10),
        ),
    ]
    db.add_all(transactions)
    db.flush()
    db.add_all(
        [
            CreditLog(user_id=demo_user.id, transaction_id=transactions[0].id, type=CreditLogType.PURCHASE, amount=100, balance_after=100, description="Purchased package: Starter", created_at=now - timedelta(days=12)),
            CreditLog(user_id=demo_user.id, transaction_id=transactions[2].id, type=CreditLogType.PURCHASE, amount=2000, balance_after=2100, description="Purchased package: Business", created_at=now - timedelta(days=3)),
            CreditLog(user_id=demo_user.id, transaction_id=None, type=CreditLogType.USAGE, amount=-80, balance_after=2020, description="Image generation usage", created_at=now - timedelta(days=1)),
            CreditLog(user_id=demo_user.id, transaction_id=None, type=CreditLogType.ADJUSTMENT, amount=50, balance_after=2070, description="Support credit adjustment", created_at=now - timedelta(hours=4)),
        ]
    )
    existing_feature_ids = {user_feature.feature_id for user_feature in demo_user.features}
    for package_feature in package_map["Business"].package_features:
        if package_feature.feature_id not in existing_feature_ids:
            db.add(
                UserFeature(
                    user_id=demo_user.id,
                    feature_id=package_feature.feature_id,
                    unlocked_by_package_id=package_map["Business"].id,
                    unlocked_at=now - timedelta(days=3),
                )
            )
    demo_user.current_credits = 2070
    db.commit()
    logger.info("Demo transactions, credit logs, and feature unlocks seeded.")


def seed_data(db: Session) -> None:
    # Check if we already have users to prevent double seeding
    if db.query(User).first():
        seed_demo_history(db)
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

    db_packages = []
    for p_data in packages_data:
        features = p_data.pop("features")
        package = Package(**p_data)
        for feature in features:
            package.package_features.append(PackageFeature(feature=feature))
        db.add(package)
        db_packages.append(package)
    
    db.commit()
    logger.info("Packages seeded.")

    # 3. Create Demo Users
    users = {}
    for account in DEMO_ACCOUNTS:
        user = User(
            email=account["email"],
            password_hash=get_password_hash(account["password"]),
            full_name=account["full_name"],
            role=account["role"],
            current_credits=999999 if account["role"] == Role.ADMIN else 2070,
        )
        db.add(user)
        users[account["email"]] = user
    db.commit()
    logger.info("Users seeded (admin@example.com and user@example.com).")

    seed_demo_history(db)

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
