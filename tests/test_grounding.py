import pytest

from app.domain.grounding import GroundingError, apply
from app.domain.models import Restaurant


def _restaurant(
    restaurant_id: str = "r_1",
    *,
    name: str = "Store Name",
    rating: float = 4.1,
    votes: int = 100,
    cost_for_two: int = 800,
    location: str = "Banashankari",
) -> Restaurant:
    return Restaurant(
        id=restaurant_id,
        name=name,
        location=location,
        location_key=location.lower(),
        listed_city="Basavanagudi",
        cuisines=["Chinese"],
        cuisine_keys=["chinese"],
        rating=rating,
        votes=votes,
        cost_for_two=cost_for_two,
        budget_band="medium",
    )


def test_grounding_attaches_store_fields_not_model_numbers() -> None:
    candidates = [_restaurant(name="Jalsa", rating=4.1, votes=804, cost_for_two=800)]
    parsed = {
        "summary": "A solid Chinese pick.",
        "rankings": [
            {
                "id": "r_1",
                "explanation": "Great fit.",
                # Model-invented fields must be ignored even if present.
                "name": "Hallucinated Cafe",
                "rating": 9.9,
                "votes": 1,
                "cost_for_two": 50,
            }
        ],
    }

    summary, grounded = apply(parsed, candidates)
    assert summary == "A solid Chinese pick."
    assert len(grounded) == 1
    card = grounded[0]
    assert card.id == "r_1"
    assert card.name == "Jalsa"
    assert card.rating == 4.1
    assert card.votes == 804
    assert card.cost_for_two == 800
    assert card.location == "Banashankari"
    assert card.rank == 1
    assert card.explanation == "Great fit."


def test_grounding_drops_unknown_and_duplicate_ids() -> None:
    candidates = [_restaurant("r_1"), _restaurant("r_2", name="Second")]
    parsed = {
        "summary": "ok",
        "rankings": [
            {"id": "r_unknown", "explanation": "nope"},
            {"id": "r_1", "explanation": "first"},
            {"id": "r_1", "explanation": "duplicate"},
            {"id": "r_2", "explanation": "second"},
        ],
    }
    _, grounded = apply(parsed, candidates)
    assert [card.id for card in grounded] == ["r_1", "r_2"]
    assert grounded[0].explanation == "first"


def test_grounding_trims_long_explanations() -> None:
    candidates = [_restaurant()]
    long_text = "x" * 500
    _, grounded = apply(
        {"summary": "", "rankings": [{"id": "r_1", "explanation": long_text}]},
        candidates,
    )
    assert len(grounded[0].explanation) <= 400
    assert grounded[0].explanation.endswith("…")


def test_grounding_unknown_only_raises() -> None:
    candidates = [_restaurant()]
    with pytest.raises(GroundingError):
        apply(
            {
                "summary": "invented",
                "rankings": [{"id": "r_missing", "explanation": "nope"}],
            },
            candidates,
        )


def test_grounding_respects_max_results() -> None:
    candidates = [_restaurant("r_1"), _restaurant("r_2"), _restaurant("r_3")]
    parsed = {
        "summary": "top",
        "rankings": [
            {"id": "r_1", "explanation": "a"},
            {"id": "r_2", "explanation": "b"},
            {"id": "r_3", "explanation": "c"},
        ],
    }
    _, grounded = apply(parsed, candidates, max_results=2)
    assert [card.id for card in grounded] == ["r_1", "r_2"]
