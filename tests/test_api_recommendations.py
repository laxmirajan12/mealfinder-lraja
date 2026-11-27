from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.domain.models import Restaurant
from app.main import app
from app.services.llm import FakeLLM


def _restaurant(
    restaurant_id: str = "r_1",
    *,
    name: str = "Jalsa",
    location: str = "Banashankari",
    location_key: str = "banashankari",
) -> Restaurant:
    return Restaurant(
        id=restaurant_id,
        name=name,
        location=location,
        location_key=location_key,
        listed_city="Basavanagudi",
        cuisines=["Chinese", "North Indian"],
        cuisine_keys=["chinese", "north indian"],
        rating=4.1,
        votes=804,
        cost_for_two=800,
        budget_band="medium",
        rest_type="Casual Dining",
        online_order=True,
    )


@pytest.fixture
def api_client(monkeypatch: pytest.MonkeyPatch):
    restaurants = [
        _restaurant("r_1", name="Jalsa"),
        _restaurant("r_2", name="Spice Elephant"),
    ]
    monkeypatch.setattr("app.main.ensure_cache", lambda **kwargs: None)
    monkeypatch.setattr("app.main.load_restaurants", lambda path: restaurants)
    monkeypatch.setattr("app.api.routes.is_configured", lambda: True)
    with TestClient(app) as client:
        yield client, restaurants


def test_invalid_budget_returns_422(api_client) -> None:
    client, _ = api_client
    response = client.post(
        "/api/recommendations",
        json={
            "location": "Banashankari",
            "budget": "luxury",
            "cuisine": "Chinese",
        },
    )
    assert response.status_code == 422


def test_empty_filter_returns_200_without_llm(
    api_client, monkeypatch: pytest.MonkeyPatch
) -> None:
    client, _ = api_client
    fake = FakeLLM({"summary": "should not run", "rankings": [{"id": "r_1", "explanation": "x"}]})
    monkeypatch.setattr("app.services.recommender.complete", fake.complete)

    response = client.post(
        "/api/recommendations",
        json={
            "location": "Atlantis",
            "budget": "low",
            "cuisine": "Martian",
            "min_rating": 5.0,
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["candidate_count"] == 0
    assert body["recommendations"] == []
    assert "No restaurants matched" in body["summary"]
    assert fake.calls == []


def test_blank_location_and_cuisine_still_returns_matches(
    api_client, monkeypatch: pytest.MonkeyPatch
) -> None:
    client, _ = api_client
    fake = FakeLLM(
        {
            "summary": "Top medium-budget picks.",
            "rankings": [{"id": "r_1", "explanation": "Strong rating."}],
        }
    )
    monkeypatch.setattr("app.services.recommender.complete", fake.complete)

    response = client.post(
        "/api/recommendations",
        json={"budget": "medium", "min_rating": 4.0},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["candidate_count"] == 2
    assert body["recommendations"][0]["id"] == "r_1"
    assert len(fake.calls) == 1


def test_happy_path_returns_grounded_cards(
    api_client, monkeypatch: pytest.MonkeyPatch
) -> None:
    client, _ = api_client
    fake = FakeLLM(
        {
            "summary": "A strong Chinese option nearby.",
            "rankings": [{"id": "r_1", "explanation": "Rated 4.1 in band."}],
        }
    )
    monkeypatch.setattr("app.services.recommender.complete", fake.complete)

    response = client.post(
        "/api/recommendations",
        json={
            "location": "Banashankari",
            "budget": "medium",
            "cuisine": "Chinese",
            "min_rating": 4.0,
            "additional_preferences": "casual dinner",
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["candidate_count"] >= 1
    assert len(body["recommendations"]) == 1
    card = body["recommendations"][0]
    assert card["id"] == "r_1"
    assert card["name"] == "Jalsa"
    assert card["rating"] == 4.1
    assert card["cost_for_two"] == 800
    assert card["rank"] == 1
    assert "Rated 4.1" in card["explanation"]
    assert len(fake.calls) == 1


def test_unknown_ids_return_502(api_client, monkeypatch: pytest.MonkeyPatch) -> None:
    client, _ = api_client
    fake = FakeLLM(
        {
            "summary": "invented",
            "rankings": [{"id": "r_missing", "explanation": "nope"}],
        }
    )
    monkeypatch.setattr("app.services.recommender.complete", fake.complete)

    response = client.post(
        "/api/recommendations",
        json={
            "location": "Banashankari",
            "budget": "medium",
            "cuisine": "Chinese",
        },
    )
    assert response.status_code == 502


def test_missing_llm_config_returns_503(
    api_client, monkeypatch: pytest.MonkeyPatch
) -> None:
    client, _ = api_client
    monkeypatch.setattr("app.api.routes.is_configured", lambda: False)
    response = client.post(
        "/api/recommendations",
        json={
            "location": "Banashankari",
            "budget": "medium",
            "cuisine": "Chinese",
        },
    )
    assert response.status_code == 503
    assert "LLM" in response.json()["detail"]


def test_health_still_available_without_llm(
    api_client, monkeypatch: pytest.MonkeyPatch
) -> None:
    client, _ = api_client
    monkeypatch.setattr("app.api.routes.is_configured", lambda: False)
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["store_loaded"] is True
