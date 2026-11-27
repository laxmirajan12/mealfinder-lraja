from app.domain.filter import cap, filter_candidates, match, normalize_key
from app.domain.models import Preferences, Restaurant


def _restaurant(**overrides) -> Restaurant:
    base = {
        "id": "r_1",
        "name": "Test Place",
        "location": "Banashankari",
        "location_key": "banashankari",
        "listed_city": "Basavanagudi",
        "cuisines": ["North Indian", "Chinese"],
        "cuisine_keys": ["north indian", "chinese"],
        "rating": 4.1,
        "votes": 100,
        "cost_for_two": 800,
        "budget_band": "medium",
    }
    base.update(overrides)
    return Restaurant(**base)


def _prefs(**overrides) -> Preferences:
    base = {
        "location": "Banashankari",
        "budget": "medium",
        "cuisine": "chinese",
        "min_rating": 0.0,
    }
    base.update(overrides)
    return Preferences(**base)


def test_normalize_key_trims_and_lowercases() -> None:
    assert normalize_key("  Banashankari  ") == "banashankari"
    assert normalize_key("North  Indian") == "north indian"


def test_match_happy_path() -> None:
    restaurants = [_restaurant()]
    result = match(restaurants, _prefs())
    assert len(result) == 1
    assert result[0].id == "r_1"


def test_match_location_case_and_whitespace() -> None:
    restaurants = [_restaurant()]
    result = match(restaurants, _prefs(location="  BANASHANKARI "))
    assert len(result) == 1


def test_match_location_via_listed_city() -> None:
    restaurants = [_restaurant()]
    result = match(restaurants, _prefs(location="Basavanagudi"))
    assert len(result) == 1


def test_blank_location_matches_every_area() -> None:
    restaurants = [
        _restaurant(id="r_1"),
        _restaurant(id="r_2", location="Koramangala", location_key="koramangala"),
    ]
    result = match(restaurants, _prefs(location=""))
    assert [r.id for r in result] == ["r_1", "r_2"]


def test_blank_cuisine_matches_every_cuisine() -> None:
    restaurants = [
        _restaurant(id="r_1", cuisine_keys=["chinese"], cuisines=["Chinese"]),
        _restaurant(id="r_2", cuisine_keys=["italian"], cuisines=["Italian"]),
    ]
    result = match(restaurants, _prefs(cuisine="   "))
    assert [r.id for r in result] == ["r_1", "r_2"]


def test_blank_location_and_cuisine_still_apply_budget_and_rating() -> None:
    restaurants = [
        _restaurant(id="r_keep"),
        _restaurant(id="r_low_rating", rating=3.0),
        _restaurant(id="r_high_budget", budget_band="high", cost_for_two=2000),
    ]
    result = match(restaurants, _prefs(location="", cuisine="", min_rating=4.0))
    assert [r.id for r in result] == ["r_keep"]


def test_match_fails_wrong_location() -> None:
    restaurants = [_restaurant()]
    assert match(restaurants, _prefs(location="Koramangala")) == []


def test_match_fails_wrong_budget() -> None:
    restaurants = [_restaurant()]
    assert match(restaurants, _prefs(budget="low")) == []


def test_match_cuisine_substring_case_insensitive() -> None:
    restaurants = [_restaurant(cuisine_keys=["north indian"], cuisines=["North Indian"])]
    result = match(restaurants, _prefs(cuisine="INDIAN"))
    assert len(result) == 1


def test_match_multiple_cuisines_matches_any() -> None:
    restaurants = [
        _restaurant(id="r_1", cuisine_keys=["north indian"], cuisines=["North Indian"]),
        _restaurant(id="r_2", cuisine_keys=["italian"], cuisines=["Italian"]),
        _restaurant(id="r_3", cuisine_keys=["thai"], cuisines=["Thai"]),
    ]
    result = match(restaurants, _prefs(cuisine="North Indian, Italian ,  "))
    assert [r.id for r in result] == ["r_1", "r_2"]


def test_match_fails_wrong_cuisine() -> None:
    restaurants = [_restaurant()]
    assert match(restaurants, _prefs(cuisine="italian")) == []


def test_match_enforces_min_rating() -> None:
    restaurants = [_restaurant(rating=3.8)]
    assert match(restaurants, _prefs(min_rating=4.0)) == []
    assert len(match(restaurants, _prefs(min_rating=3.8))) == 1


def test_cap_orders_by_rating_then_votes_and_limits() -> None:
    restaurants = [
        _restaurant(id="r_low", rating=3.5, votes=999),
        _restaurant(id="r_top", rating=4.5, votes=10),
        _restaurant(id="r_mid_high_votes", rating=4.0, votes=200),
        _restaurant(id="r_mid_low_votes", rating=4.0, votes=50),
    ]
    capped = cap(restaurants, limit=3)
    assert [r.id for r in capped] == ["r_top", "r_mid_high_votes", "r_mid_low_votes"]


def test_cap_default_max_candidates_is_15() -> None:
    restaurants = [
        _restaurant(id=f"r_{i}", rating=4.0, votes=i) for i in range(20)
    ]
    capped = cap(restaurants)
    assert len(capped) == 15
    assert capped[0].votes == 19
    assert capped[-1].votes == 5


def test_filter_candidates_combines_match_and_cap() -> None:
    restaurants = [
        _restaurant(id="r_keep_high", rating=4.8, votes=10),
        _restaurant(id="r_keep_low", rating=4.0, votes=5),
        _restaurant(id="r_wrong_loc", location="Koramangala", location_key="koramangala"),
        _restaurant(id="r_wrong_budget", budget_band="high", cost_for_two=2000),
    ]
    result = filter_candidates(restaurants, _prefs(), limit=1)
    assert len(result) == 1
    assert result[0].id == "r_keep_high"


def test_impossible_combination_returns_empty() -> None:
    restaurants = [_restaurant()]
    result = filter_candidates(
        restaurants,
        _prefs(location="Atlantis", cuisine="Martian", budget="low", min_rating=5.0),
    )
    assert result == []
