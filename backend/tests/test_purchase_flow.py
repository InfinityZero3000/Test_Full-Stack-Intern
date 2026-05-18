from uuid import uuid4


def test_purchase_adds_credits_logs_transaction_and_unlocks_features(
    client,
    create_user,
    auth_headers,
    create_feature,
    create_package,
):
    user = create_user("buyer@example.com")
    chat = create_feature("BASIC_CHAT", "Basic Chat")
    image = create_feature("IMAGE_GENERATION", "Image Generation")
    package = create_package("Creator", 500, 149000, [chat, image])
    headers = auth_headers(user.email)

    denied_before_purchase = client.post("/api/v1/tools/generate-image", headers=headers)
    assert denied_before_purchase.status_code == 403

    purchase_response = client.post(
        "/api/v1/credits/purchase",
        headers=headers,
        json={"packageId": str(package.id), "idempotencyKey": "purchase-1"},
    )
    assert purchase_response.status_code == 200
    assert purchase_response.json()["creditsAdded"] == 500
    assert purchase_response.json()["currentCredits"] == 500
    assert set(purchase_response.json()["unlockedFeatures"]) == {
        "BASIC_CHAT",
        "IMAGE_GENERATION",
    }

    allowed_after_purchase = client.post("/api/v1/tools/generate-image", headers=headers)
    assert allowed_after_purchase.status_code == 200

    replay_response = client.post(
        "/api/v1/credits/purchase",
        headers=headers,
        json={"packageId": str(package.id), "idempotencyKey": "purchase-1"},
    )
    assert replay_response.status_code == 200
    assert replay_response.json()["transactionId"] == purchase_response.json()["transactionId"]
    assert replay_response.json()["currentCredits"] == 500

    transactions = client.get("/api/v1/transactions/me", headers=headers)
    logs = client.get("/api/v1/credits/logs", headers=headers)
    assert len(transactions.json()) == 1
    assert len(logs.json()) == 1


def test_purchase_rejects_missing_or_inactive_package(
    client,
    create_user,
    auth_headers,
    create_feature,
    create_package,
):
    user = create_user("buyer@example.com")
    chat = create_feature("BASIC_CHAT")
    inactive = create_package("Inactive", 100, 49000, [chat], is_active=False)
    headers = auth_headers(user.email)

    missing_response = client.post(
        "/api/v1/credits/purchase",
        headers=headers,
        json={"packageId": str(uuid4()), "idempotencyKey": "missing"},
    )
    assert missing_response.status_code == 404

    inactive_response = client.post(
        "/api/v1/credits/purchase",
        headers=headers,
        json={"packageId": str(inactive.id), "idempotencyKey": "inactive"},
    )
    assert inactive_response.status_code == 400


def test_higher_tier_package_unlocks_additional_tools(
    client,
    create_user,
    auth_headers,
    create_feature,
    create_package,
):
    user = create_user("business@example.com")
    chat = create_feature("BASIC_CHAT", "Basic Chat")
    auto_post = create_feature("AUTO_POST", "Auto Post")
    starter = create_package("Starter", 100, 49000, [chat])
    business = create_package("Business", 2000, 399000, [chat, auto_post])
    headers = auth_headers(user.email)

    client.post(
        "/api/v1/credits/purchase",
        headers=headers,
        json={"packageId": str(starter.id), "idempotencyKey": "starter"},
    )
    assert client.post("/api/v1/tools/auto-post", headers=headers).status_code == 403

    client.post(
        "/api/v1/credits/purchase",
        headers=headers,
        json={"packageId": str(business.id), "idempotencyKey": "business"},
    )
    assert client.post("/api/v1/tools/auto-post", headers=headers).status_code == 200
