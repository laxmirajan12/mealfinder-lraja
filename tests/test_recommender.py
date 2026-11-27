import pytest

from app.domain.grounding import GroundingError
from app.domain.models import Preferences, Restaurant
from app.services.llm import FakeLLM, LLMError
from app.services.recommender import recommend


def _restaurant(
    restaurant_id: str = "r_1",
    *,
    location: str = "Banashankari",
    location_key: str = "banashankari",
    cuisines: list[str] | None = None,
    cuisine_keys: list[str] | None = None,
    rating: float = 4.1,
    votes: int = 100,
    budget_band: str = "medium",
    cost_for_two: int = 800,
    name: str = "Test Place",
) -> Restaurant:
    return Restaurant(
        id=restaurant_id,
        name=name,
        location=location,
        location_key=location_key,
        listed_city="Basavanagudi",
        cuisines=cuisines or ["Chinese"],
        cuisine_keys=cuisine_keys or ["chinese"],
        rating=rating,
        votes=votes,
        cost_for_two=cost_for_two,
        budget_band=budget_band,
    )


def _prefs(**overrides) -> Preferences:
    base = {
        "location": "Banashankari",
        "budget": "medium",
        "cuisine": "Chinese",
        "min_rating": 3.5,
    }
    base.update(overrides)
    return Preferences(**base)


def test_empty_filter_skips_llm() -> None:
    fake = FakeLLM({"summary": "should not run", "rankings": [{"id": "r_1", "explanation": "x"}]})
    result = recommend(
        _prefs(location="Atlantis"),
        [_restaurant()],
        complete_fn=fake.complete,
    )
    assert result.candidate_count == 0
    assert result.recommendations == []
    assert "No restaurants matched" in result.summary
    assert fake.calls == []


def test_happy_path_grounds_known_ids() -> None:
    restaurants = [
        _restaurant("r_1", name="Jalsa", rating=4.1, votes=804),
        _restaurant("r_2", name="Spice Elephant", rating=4.0, votes=500),
    ]
    fake = FakeLLM(
        {
            "summary": "Two Chinese picks.",
            "rankings": [
                {"id": "r_1", "explanation": "Best match."},
                {"id": "r_ghost", "explanation": "Invented."},
            ],
        }
    )
    result = recommend(_prefs(), restaurants, complete_fn=fake.complete)
    assert result.candidate_count == 2
    assert len(result.recommendations) == 1
    card = result.recommendations[0]
    assert card.id == "r_1"
    assert card.name == "Jalsa"
    assert card.rating == 4.1
    assert card.cost_for_two == 800
    assert card.rank == 1
    assert card.explanation == "Best match."
    assert len(fake.calls) == 1


def test_unknown_ids_only_raises_grounding_error() -> None:
    fake = FakeLLM(
        {
            "summary": "bad",
            "rankings": [{"id": "r_missing", "explanation": "nope"}],
        }
    )
    with pytest.raises(GroundingError):
        recommend(_prefs(), [_restaurant()], complete_fn=fake.complete)


def test_parse_failure_retries_once() -> None:
    fake = FakeLLM(
        [
            "not-json",
            {
                "summary": "Recovered.",
                "rankings": [{"id": "r_1", "explanation": "ok"}],
            },
        ]
    )
    result = recommend(_prefs(), [_restaurant()], complete_fn=fake.complete)
    assert len(fake.calls) == 2
    assert result.recommendations[0].id == "r_1"
    assert "JSON" in fake.calls[1][1] or "json" in fake.calls[1][1]


def test_double_parse_failure_raises_llm_error() -> None:
    fake = FakeLLM(["not-json", "still-bad"])
    with pytest.raises(LLMError):
        recommend(_prefs(), [_restaurant()], complete_fn=fake.complete)
