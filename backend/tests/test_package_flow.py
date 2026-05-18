from app.models.enums import Role


def test_public_only_sees_active_packages_and_admin_manages_packages(
    client,
    create_user,
    auth_headers,
    create_feature,
    create_package,
):
    admin = create_user("admin@example.com", role=Role.ADMIN)
    user = create_user("user@example.com")
    chat = create_feature("BASIC_CHAT", "Basic Chat")
    image = create_feature("IMAGE_GENERATION", "Image Generation")
    active = create_package("Starter", 100, 49000, [chat])
    create_package("Hidden", 10, 1000, [chat], is_active=False)

    public_response = client.get("/api/v1/packages/")
    assert public_response.status_code == 200
    assert [package["name"] for package in public_response.json()] == ["Starter"]
    assert public_response.json()[0]["features"][0]["code"] == "BASIC_CHAT"

    admin_list_response = client.get("/api/v1/packages/admin", headers=auth_headers(admin.email))
    assert admin_list_response.status_code == 200
    assert {package["name"] for package in admin_list_response.json()} == {"Starter", "Hidden"}

    detail_response = client.get(f"/api/v1/packages/{active.id}")
    assert detail_response.status_code == 200

    forbidden_create = client.post(
        "/api/v1/packages/",
        headers=auth_headers(user.email),
        json={
            "name": "Creator",
            "description": "Creator package",
            "price": 149000,
            "credits": 500,
            "feature_ids": [str(image.id)],
        },
    )
    assert forbidden_create.status_code == 403

    create_response = client.post(
        "/api/v1/packages/",
        headers=auth_headers(admin.email),
        json={
            "name": "Creator",
            "description": "Creator package",
            "price": 149000,
            "credits": 500,
            "feature_ids": [str(chat.id), str(image.id)],
        },
    )
    assert create_response.status_code == 200
    creator_id = create_response.json()["id"]
    assert {feature["code"] for feature in create_response.json()["features"]} == {
        "BASIC_CHAT",
        "IMAGE_GENERATION",
    }

    update_response = client.patch(
        f"/api/v1/packages/{creator_id}",
        headers=auth_headers(admin.email),
        json={"credits": 700, "feature_ids": [str(image.id)]},
    )
    assert update_response.status_code == 200
    assert update_response.json()["credits"] == 700
    assert [feature["code"] for feature in update_response.json()["features"]] == [
        "IMAGE_GENERATION"
    ]

    disable_response = client.delete(
        f"/api/v1/packages/{creator_id}",
        headers=auth_headers(admin.email),
    )
    assert disable_response.status_code == 200
    assert client.get(f"/api/v1/packages/{creator_id}").status_code == 404
