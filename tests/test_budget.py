from app.domain.budget import cost_to_band


def test_budget_500_is_low() -> None:
    assert cost_to_band(500) == "low"


def test_budget_501_is_medium() -> None:
    assert cost_to_band(501) == "medium"


def test_budget_1500_is_medium() -> None:
    assert cost_to_band(1500) == "medium"


def test_budget_1501_is_high() -> None:
    assert cost_to_band(1501) == "high"


def test_budget_none_and_negative() -> None:
    assert cost_to_band(None) is None
    assert cost_to_band(-1) is None
