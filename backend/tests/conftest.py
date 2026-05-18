import os
import sys
import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

TEST_DB_PATH = Path(tempfile.gettempdir()) / "saas_credits_test.db"
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB_PATH}"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal, engine  # noqa: E402
from app.core.security import get_password_hash  # noqa: E402
from app.main import app  # noqa: E402
from app.models.base import Base  # noqa: E402
from app.models.enums import Role  # noqa: E402
from app.models.feature import Feature  # noqa: E402
from app.models.package import Package  # noqa: E402
from app.models.package_feature import PackageFeature  # noqa: E402
from app.models.user import User  # noqa: E402
from app.services.mock_payment import MockPaymentService  # noqa: E402


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(autouse=True)
def successful_payment(monkeypatch):
    monkeypatch.setattr(
        MockPaymentService,
        "process_payment",
        staticmethod(lambda amount: {"status": "SUCCESS", "payment_ref": "MOCK_TXN_TEST"}),
    )


@pytest.fixture
def create_user(db_session):
    def _create_user(email: str, password: str = "Password123", role: Role = Role.USER):
        user = User(
            email=email,
            password_hash=get_password_hash(password),
            full_name=email.split("@")[0],
            role=role,
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
        return user

    return _create_user


@pytest.fixture
def auth_headers(client):
    def _auth_headers(email: str, password: str = "Password123"):
        response = client.post(
            "/api/v1/auth/login",
            data={"username": email, "password": password},
        )
        token = response.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}

    return _auth_headers


@pytest.fixture
def create_feature(db_session):
    def _create_feature(code: str, name: str | None = None):
        feature = Feature(code=code, name=name or code.title(), description=f"{code} feature")
        db_session.add(feature)
        db_session.commit()
        db_session.refresh(feature)
        return feature

    return _create_feature


@pytest.fixture
def create_package(db_session):
    def _create_package(name: str, credits: int, price: float, features=None, is_active: bool = True):
        package = Package(
            name=name,
            description=f"{name} package",
            credits=credits,
            price=price,
            is_active=is_active,
        )
        db_session.add(package)
        db_session.flush()
        for feature in features or []:
            db_session.add(PackageFeature(package_id=package.id, feature_id=feature.id))
        db_session.commit()
        db_session.refresh(package)
        return package

    return _create_package
