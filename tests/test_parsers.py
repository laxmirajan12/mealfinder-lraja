from app.services.ingestion import parse_cost, parse_rating, parse_yes_no, split_cuisines


def test_parse_rating_fraction() -> None:
    assert parse_rating("4.1/5") == 4.1


def test_parse_rating_rejects_junk() -> None:
    assert parse_rating("NEW") is None
    assert parse_rating("-") is None
    assert parse_rating("") is None
    assert parse_rating(None) is None


def test_parse_cost_with_commas() -> None:
    assert parse_cost("1,200") == 1200


def test_parse_cost_rejects_empty() -> None:
    assert parse_cost("") is None
    assert parse_cost(None) is None


def test_parse_yes_no() -> None:
    assert parse_yes_no("Yes") is True
    assert parse_yes_no("No") is False
    assert parse_yes_no("") is False


def test_split_cuisines_trims() -> None:
    assert split_cuisines("Italian,  Chinese ,North Indian") == [
        "Italian",
        "Chinese",
        "North Indian",
    ]
