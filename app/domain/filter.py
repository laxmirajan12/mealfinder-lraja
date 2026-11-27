"""Structured restaurant filter: match preferences, sort, and cap candidates."""

from __future__ import annotations

import argparse
import re
from pathlib import Path
from typing import Iterable, Optional

from app.config import DATA_CACHE_PATH, MAX_CANDIDATES
from app.domain.models import Preferences, Restaurant

_WHITESPACE_RE = re.compile(r"\s+")


def normalize_key(value: str) -> str:
    """Trim, collapse whitespace, and lowercase for matching."""
    if value is None:
        return ""
    text = str(value).strip()
    if not text:
        return ""
    return _WHITESPACE_RE.sub(" ", text).lower()


def _matches_location(restaurant: Restaurant, location_key: str) -> bool:
    """Blank location matches every area."""
    if not location_key:
        return True
    if restaurant.location_key == location_key:
        return True
    return normalize_key(restaurant.listed_city) == location_key


def split_cuisine_keys(cuisine: str) -> list[str]:
    """Split a comma-separated cuisine preference into normalized keys."""
    parts = (normalize_key(part) for part in str(cuisine or "").split(","))
    return [part for part in parts if part]


def _matches_cuisine(restaurant: Restaurant, cuisine_keys: list[str]) -> bool:
    """True if any requested cuisine is a substring of any restaurant cuisine.

    An empty request matches every restaurant.
    """
    if not cuisine_keys:
        return True
    return any(
        wanted in key for wanted in cuisine_keys for key in restaurant.cuisine_keys
    )


def match(
    restaurants: Iterable[Restaurant],
    preferences: Preferences,
) -> list[Restaurant]:
    """Keep rows that satisfy location, budget, cuisine, and min rating."""
    location_key = normalize_key(preferences.location)
    budget = normalize_key(preferences.budget)
    cuisine_keys = split_cuisine_keys(preferences.cuisine)
    min_rating = preferences.min_rating

    survivors: list[Restaurant] = []
    for restaurant in restaurants:
        if not _matches_location(restaurant, location_key):
            continue
        if normalize_key(restaurant.budget_band) != budget:
            continue
        if not _matches_cuisine(restaurant, cuisine_keys):
            continue
        if restaurant.rating < min_rating:
            continue
        survivors.append(restaurant)
    return survivors


def cap(
    restaurants: list[Restaurant],
    limit: Optional[int] = None,
) -> list[Restaurant]:
    """Sort by rating desc, then votes desc, and keep at most `limit` rows."""
    max_candidates = MAX_CANDIDATES if limit is None else limit
    ordered = sorted(
        restaurants,
        key=lambda r: (r.rating, r.votes),
        reverse=True,
    )
    if max_candidates < 0:
        return []
    return ordered[:max_candidates]


def filter_candidates(
    restaurants: Iterable[Restaurant],
    preferences: Preferences,
    limit: Optional[int] = None,
) -> list[Restaurant]:
    """Match preferences, then sort and cap for the LLM candidate list."""
    return cap(match(restaurants, preferences), limit=limit)


def _cli() -> None:
    parser = argparse.ArgumentParser(
        description="Sanity-check how many restaurants match a preference set.",
    )
    parser.add_argument("--location", required=True)
    parser.add_argument("--budget", required=True, choices=["low", "medium", "high"])
    parser.add_argument("--cuisine", required=True)
    parser.add_argument("--min-rating", type=float, default=0.0)
    parser.add_argument(
        "--cache",
        type=str,
        default=str(DATA_CACHE_PATH),
        help="Path to restaurants.json (default: DATA_CACHE_PATH).",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help=f"Candidate cap (default: MAX_CANDIDATES={MAX_CANDIDATES}).",
    )
    args = parser.parse_args()

    from app.store.loader import load_restaurants

    restaurants = load_restaurants(cache_path=Path(args.cache))
    preferences = Preferences(
        location=args.location,
        budget=args.budget,
        cuisine=args.cuisine,
        min_rating=args.min_rating,
    )
    matched = match(restaurants, preferences)
    capped = cap(matched, limit=args.limit)

    print(f"store_count={len(restaurants)}")
    print(f"match_count={len(matched)}")
    print(f"candidate_count={len(capped)}")
    for index, restaurant in enumerate(capped, start=1):
        print(
            f"{index:02d}. {restaurant.id} | {restaurant.name} | "
            f"{restaurant.location} | {', '.join(restaurant.cuisines)} | "
            f"rating={restaurant.rating} votes={restaurant.votes} "
            f"cost={restaurant.cost_for_two} band={restaurant.budget_band}"
        )


if __name__ == "__main__":
    _cli()
