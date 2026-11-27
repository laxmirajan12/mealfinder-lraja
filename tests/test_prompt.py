from app.domain.models import Preferences, Restaurant
from app.services.prompt import build


def _restaurant(restaurant_id: str = "r_1042") -> Restaurant:
    return Restaurant(
        id=restaurant_id,
        name="Example Kitchen",
        location="Banashankari",
        location_key="banashankari",
        listed_city="Basavanagudi",
        cuisines=["Italian", "Continental"],
        cuisine_keys=["italian", "continental"],
        rating=4.2,
        votes=980,
        cost_for_two=800,
        budget_band="medium",
        rest_type="Casual Dining",
        online_order=True,
        book_table=False,
        dish_liked="Pasta",
        listed_type="Dine-out",
    )


def test_build_includes_candidate_ids_and_preferences() -> None:
    preferences = Preferences(
        location="Banashankari",
        budget="medium",
        cuisine="Italian",
        min_rating=4.0,
        additional_preferences="quiet family dinner",
    )
    system, user = build(preferences, [_restaurant("r_1042"), _restaurant("r_99")])

    assert "Never invent" in system or "never invent" in system.lower()
    assert "JSON" in system
    assert "r_1042" in user
    assert "r_99" in user
    assert "Banashankari" in user
    assert "quiet family dinner" in user
    assert "cost_for_two" in user
    assert "rest_type" in user
