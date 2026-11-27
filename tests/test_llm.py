import json

import pytest

from app.domain.grounding import apply
from app.domain.models import Preferences, Restaurant
from app.services.llm import FakeLLM, LLMConfigError, complete, parse_rankings_payload
from app.services.prompt import build


def _restaurant(restaurant_id: str) -> Restaurant:
    return Restaurant(
        id=restaurant_id,
        name=f"Place {restaurant_id}",
        location="Banashankari",
        location_key="banashankari",
        listed_city="Basavanagudi",
        cuisines=["Chinese"],
        cuisine_keys=["chinese"],
        rating=4.0,
        votes=50,
        cost_for_two=700,
        budget_band="medium",
    )


def test_parse_rankings_payload_happy_path() -> None:
    text = json.dumps(
        {
            "summary": "Top picks",
            "rankings": [{"id": "r_1", "explanation": "fits"}],
        }
    )
    parsed = parse_rankings_payload(text)
    assert parsed["summary"] == "Top picks"
    assert parsed["rankings"] == [{"id": "r_1", "explanation": "fits"}]


def test_parse_rankings_payload_strips_fences() -> None:
    text = '```json\n{"summary":"ok","rankings":[{"id":"r_1","explanation":"x"}]}\n```'
    parsed = parse_rankings_payload(text)
    assert parsed["rankings"][0]["id"] == "r_1"


def test_fake_llm_offline_ranking_and_grounding() -> None:
    candidates = [_restaurant("r_1"), _restaurant("r_2")]
    preferences = Preferences(
        location="Banashankari",
        budget="medium",
        cuisine="Chinese",
        min_rating=3.5,
    )
    fake = FakeLLM(
        {
            "summary": "Two Chinese options nearby.",
            "rankings": [
                {"id": "r_2", "explanation": "Slightly better fit."},
                {"id": "r_1", "explanation": "Also good."},
                {"id": "r_ghost", "explanation": "Invented."},
            ],
        }
    )
    system, user = build(preferences, candidates)
    raw = fake.complete(system, user)
    parsed = parse_rankings_payload(raw)
    summary, grounded = apply(parsed, candidates)

    assert len(fake.calls) == 1
    assert "r_1" in user and "r_2" in user
    assert summary == "Two Chinese options nearby."
    assert [card.id for card in grounded] == ["r_2", "r_1"]
    assert grounded[0].name == "Place r_2"


def test_complete_fails_clearly_without_config(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("app.services.llm.LLM_API_KEY", "")
    monkeypatch.setattr("app.services.llm.LLM_BASE_URL", "https://api.groq.com/openai/v1")
    monkeypatch.setattr("app.services.llm.LLM_MODEL", "openai/gpt-oss-20b")
    with pytest.raises(LLMConfigError):
        complete("system", "user")
