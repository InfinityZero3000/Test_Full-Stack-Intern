def test_register_login_and_read_me(client):
    register_response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "user@example.com",
            "password": "Password123",
            "full_name": "Demo User",
        },
    )
    assert register_response.status_code == 200
    assert register_response.json()["email"] == "user@example.com"
    assert "password_hash" not in register_response.json()

    duplicate_response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "user@example.com",
            "password": "Password123",
            "full_name": "Demo User",
        },
    )
    assert duplicate_response.status_code == 409

    login_response = client.post(
        "/api/v1/auth/login",
        data={"username": "user@example.com", "password": "Password123"},
    )
    assert login_response.status_code == 200

    me_response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {login_response.json()['access_token']}"},
    )
    assert me_response.status_code == 200
    assert me_response.json()["email"] == "user@example.com"


def test_register_rejects_short_password(client):
    response = client.post(
        "/api/v1/auth/register",
        json={"email": "short@example.com", "password": "short", "full_name": "Short"},
    )
    assert response.status_code == 422


def test_login_rejects_wrong_password_and_protected_endpoint_requires_auth(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "locked@example.com",
            "password": "Password123",
            "full_name": "Locked User",
        },
    )

    login_response = client.post(
        "/api/v1/auth/login",
        data={"username": "locked@example.com", "password": "WrongPassword"},
    )
    assert login_response.status_code == 400
    assert client.get("/api/v1/users/me").status_code == 401


def test_demo_accounts_only_return_seeded_users(client, db_session):
    from seed import seed_data

    assert client.get("/api/v1/auth/demo-accounts").json() == []
    seed_data(db_session)
    response = client.get("/api/v1/auth/demo-accounts")
    assert response.status_code == 200
    assert [account["email"] for account in response.json()] == [
        "user@example.com",
        "admin@example.com",
    ]
