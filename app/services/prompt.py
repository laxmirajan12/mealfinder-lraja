"""Build system and user messages for the ranking LLM."""

from __future__ import annotations

import json
from typing import Any

from app.config import MAX_RESULTS
from app.domain.models import Preferences, Restaurant

CANDIDATE_FIELDS = (
    "id",
    "name",
    "location",
    "cuisines",
    "rating",
    "votes",
    "cost_for_two",
    "rest_type",
    "online_order",
    "book_table",
    "listed_type",
    "dish_liked",
)


def _candidate_payload(restaurant: Restaurant) -> dict[str, Any]:
    data = restaurant.model_dump()
    return {field: data[field] for field in CANDIDATE_FIELDS}


def build_system_message(max_results: int = MAX_RESULTS) -> str:
    return (
        "You are a restaurant recommender. Rank ONLY restaurants from the supplied "
        "candidate list. Never invent restaurants, ids, names, ratings, costs, or "
        "cuisines that are not in that list.\n"
        "Return a single JSON object with this exact shape:\n"
        '{"summary": "one or two sentences", '
        '"rankings": [{"id": "r_123", "explanation": "why this row fits"}]}\n'
        f"Return at most {max_results} rankings, best first. "
        "Explanations must cite concrete candidate fields such as rating, cost for "
        "two, cuisine, rest type, and online order when relevant, and must reflect "
        "the user's additional preferences when those are present. "
        "Output JSON only — no markdown fences or commentary."
    )


def build_user_message(
    preferences: Preferences,
    candidates: list[Restaurant],
    max_results: int = MAX_RESULTS,
) -> str:
    payload = {
        "preferences": {
            "location": preferences.location,
            "budget": preferences.budget,
            "cuisine": preferences.cuisine,
            "min_rating": preferences.min_rating,
            "additional_preferences": preferences.additional_preferences or "",
        },
        "max_results": max_results,
        "candidates": [_candidate_payload(r) for r in candidates],
    }
    return (
        "Rank the candidates for these preferences. "
        "Use only candidate ids from the list.\n"
        f"{json.dumps(payload, ensure_ascii=True)}"
    )


def build(
    preferences: Preferences,
    candidates: list[Restaurant],
    max_results: int = MAX_RESULTS,
) -> tuple[str, str]:
    """Return (system, user) messages for the LLM."""
    return (
        build_system_message(max_results=max_results),
        build_user_message(
            preferences,
            candidates,
            max_results=max_results,
        ),
    )
