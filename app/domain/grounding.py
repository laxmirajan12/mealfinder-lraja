"""Ground LLM rankings against the filtered candidate set."""

from __future__ import annotations

from typing import Any, Iterable, Mapping, Sequence

from app.config import MAX_RESULTS
from app.domain.models import GroundedRecommendation, Restaurant

EXPLANATION_MAX_CHARS = 400


class GroundingError(ValueError):
    """Raised when no valid candidate ids remain after grounding."""


def _trim_explanation(text: str, limit: int = EXPLANATION_MAX_CHARS) -> str:
    cleaned = (text or "").strip()
    if len(cleaned) <= limit:
        return cleaned
    truncated = cleaned[: limit - 1].rstrip()
    return f"{truncated}…"


def apply(
    parsed: Mapping[str, Any],
    candidates: Sequence[Restaurant],
    max_results: int = MAX_RESULTS,
) -> tuple[str, list[GroundedRecommendation]]:
    """
    Keep only known candidate ids, attach store fields, and assign ranks.

    Returns (summary, grounded_recommendations).
    Raises GroundingError when zero valid ids remain.
    """
    by_id = {restaurant.id: restaurant for restaurant in candidates}
    rankings = parsed.get("rankings") or []
    if not isinstance(rankings, Iterable):
        raise GroundingError("Rankings payload is not a list.")

    summary = parsed.get("summary") or ""
    if not isinstance(summary, str):
        summary = str(summary)
    summary = summary.strip()

    seen: set[str] = set()
    grounded: list[GroundedRecommendation] = []

    for item in rankings:
        if not isinstance(item, Mapping):
            continue
        restaurant_id = item.get("id")
        if not isinstance(restaurant_id, str):
            continue
        restaurant_id = restaurant_id.strip()
        if not restaurant_id or restaurant_id in seen:
            continue
        restaurant = by_id.get(restaurant_id)
        if restaurant is None:
            continue
        seen.add(restaurant_id)
        grounded.append(
            GroundedRecommendation(
                id=restaurant.id,
                name=restaurant.name,
                cuisines=list(restaurant.cuisines),
                rating=restaurant.rating,
                votes=restaurant.votes,
                cost_for_two=restaurant.cost_for_two,
                location=restaurant.location,
                rank=len(grounded) + 1,
                explanation=_trim_explanation(str(item.get("explanation") or "")),
            )
        )
        if len(grounded) >= max_results:
            break

    if not grounded:
        raise GroundingError("No grounded recommendations: model cited no known ids.")

    return summary, grounded
