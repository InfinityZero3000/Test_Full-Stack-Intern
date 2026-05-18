from app.models.credit_log import CreditLog
from app.models.enums import Role
from app.models.enums import TransactionStatus
from app.models.feature import Feature
from app.models.package import Package
from app.models.transaction import Transaction
from app.models.user import User
from app.models.user_feature import UserFeature
from seed import seed_data


def test_user_credit_feature_and_history_endpoints(
    client,
    create_user,
    auth_headers,
    create_feature,
    create_package,
):
    user = create_user("history@example.com")
    chat = create_feature("BASIC_CHAT", "Basic Chat")
    package = create_package("Starter", 100, 49000, [chat])
    headers = auth_headers(user.email)

    client.post(
        "/api/v1/credits/purchase",
        headers=headers,
        json={"packageId": str(package.id), "idempotencyKey": "history-1"},
    )

    assert client.get("/api/v1/users/me", headers=headers).status_code == 200
    assert client.get("/api/v1/users/me/credits", headers=headers).json() == {
        "current_credits": 100
    }
    features_response = client.get("/api/v1/users/me/features", headers=headers)
    assert [feature["code"] for feature in features_response.json()["features"]] == ["BASIC_CHAT"]
    assert len(client.get("/api/v1/transactions/me", headers=headers).json()) == 1
    assert len(client.get("/api/v1/credits/logs", headers=headers).json()) == 1


def test_admin_can_manage_features(client, create_user, auth_headers):
    admin = create_user("admin@example.com", role=Role.ADMIN)
    headers = auth_headers(admin.email)

    create_response = client.post(
        "/api/v1/features/",
        headers=headers,
        json={"code": "AUTO_POST", "name": "Auto Post", "description": "Automation"},
    )
    assert create_response.status_code == 200

    list_response = client.get("/api/v1/features/", headers=headers)
    assert list_response.status_code == 200
    assert [feature["code"] for feature in list_response.json()] == ["AUTO_POST"]

    update_response = client.patch(
        f"/api/v1/features/{create_response.json()['id']}",
        headers=headers,
        json={"code": "AUTO_POST", "name": "Auto Publisher", "description": "Automation"},
    )
    assert update_response.status_code == 200
    assert update_response.json()["name"] == "Auto Publisher"


def test_seed_data_creates_default_records(db_session):
    seed_data(db_session)
    seed_data(db_session)
    assert db_session.query(User).count() == 2
    assert db_session.query(Feature).count() == 4
    assert db_session.query(Package).count() == 3
    assert db_session.query(Transaction).count() == 4
    assert db_session.query(CreditLog).count() == 4
    assert db_session.query(UserFeature).count() == 4
    assert db_session.query(User).filter(User.email == "user@example.com").one().current_credits == 2070


def test_transactions_can_be_filtered_by_status(
    client,
    create_user,
    auth_headers,
    create_feature,
    create_package,
    db_session,
):
    user = create_user("filter@example.com")
    chat = create_feature("BASIC_CHAT", "Basic Chat")
    package = create_package("Starter", 100, 49000, [chat])
    db_session.add_all(
        [
            Transaction(
                user_id=user.id,
                package_id=package.id,
                package_name=package.name,
                amount=package.price,
                credits=package.credits,
                status=TransactionStatus.SUCCESS,
                payment_method="MOCK_PAYMENT",
                idempotency_key="success-filter",
            ),
            Transaction(
                user_id=user.id,
                package_id=package.id,
                package_name=package.name,
                amount=package.price,
                credits=package.credits,
                status=TransactionStatus.FAILED,
                payment_method="MOCK_PAYMENT",
                idempotency_key="failed-filter",
            ),
        ]
    )
    db_session.commit()

    headers = auth_headers(user.email)
    response = client.get("/api/v1/transactions/me?status=FAILED", headers=headers)
    assert response.status_code == 200
    assert [transaction["status"] for transaction in response.json()] == ["FAILED"]


def test_admin_transactions_can_be_filtered_by_status(
    client,
    create_user,
    auth_headers,
    create_feature,
    create_package,
    db_session,
):
    admin = create_user("admin-filter@example.com", role=Role.ADMIN)
    user = create_user("buyer-filter@example.com")
    chat = create_feature("BASIC_CHAT", "Basic Chat")
    package = create_package("Starter", 100, 49000, [chat])
    db_session.add_all(
        [
            Transaction(
                user_id=user.id,
                package_id=package.id,
                package_name=package.name,
                amount=package.price,
                credits=package.credits,
                status=TransactionStatus.SUCCESS,
                payment_method="MOCK_PAYMENT",
                idempotency_key="admin-success-filter",
            ),
            Transaction(
                user_id=user.id,
                package_id=package.id,
                package_name=package.name,
                amount=package.price,
                credits=package.credits,
                status=TransactionStatus.FAILED,
                payment_method="MOCK_PAYMENT",
                idempotency_key="admin-failed-filter",
            ),
        ]
    )
    db_session.commit()

    response = client.get(
        "/api/v1/transactions/admin?status=SUCCESS",
        headers=auth_headers(admin.email),
    )
    assert response.status_code == 200
    assert [transaction["status"] for transaction in response.json()] == ["SUCCESS"]
