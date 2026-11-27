"""Load, clean, and cache the Zomato restaurant dataset."""

from __future__ import annotations

import json
import logging
import re
from pathlib import Path
from typing import Any, Optional

from datasets import load_dataset

from app.config import DATA_CACHE_PATH, DATASET_ID
from app.domain.budget import cost_to_band
from app.domain.models import Restaurant

logger = logging.getLogger(__name__)

REQUIRED_COLUMNS = (
    "name",
    "location",
    "listed_in(city)",
    "cuisines",
    "rate",
    "votes",
    "approx_cost(for two people)",
    "rest_type",
    "online_order",
    "book_table",
    "dish_liked",
    "listed_in(type)",
)

_WHITESPACE_RE = re.compile(r"\s+")


def normalize_text(value: Any) -> str:
    if value is None:
        return ""
    text = str(value).strip()
    if not text or text.lower() in {"nan", "none", "null"}:
        return ""
    return _WHITESPACE_RE.sub(" ", text)


def normalize_key(value: Any) -> str:
    return normalize_text(value).lower()


def parse_rating(value: Any) -> Optional[float]:
    """Parse rates like '4.1/5'. Reject NEW, '-', blank, and other junk."""
    text = normalize_text(value)
    if not text:
        return None
    lowered = text.lower()
    if lowered in {"new", "-", "nan"}:
        return None
    match = re.match(r"^(\d+(?:\.\d+)?)\s*/\s*5$", text)
    if match:
        rating = float(match.group(1))
    else:
        try:
            rating = float(text)
        except ValueError:
            return None
    if rating < 0 or rating > 5:
        return None
    return rating


def parse_cost(value: Any) -> Optional[int]:
    """Parse costs like '1,200' into an integer. Reject empty / non-numeric."""
    text = normalize_text(value)
    if not text:
        return None
    digits = text.replace(",", "").replace("₹", "").strip()
    if not digits:
        return None
    try:
        cost = int(float(digits))
    except ValueError:
        return None
    if cost < 0:
        return None
    return cost


def parse_votes(value: Any) -> int:
    if value is None:
        return 0
    try:
        return max(0, int(float(value)))
    except (TypeError, ValueError):
        return 0


def parse_yes_no(value: Any) -> bool:
    text = normalize_text(value).lower()
    return text in {"yes", "y", "true", "1"}


def split_cuisines(value: Any) -> list[str]:
    text = normalize_text(value)
    if not text:
        return []
    parts = [normalize_text(part) for part in text.split(",")]
    return [part for part in parts if part]


def _cell(row: dict[str, Any], column: str) -> Any:
    return row.get(column)


def _dedupe_key(name: str, location: str, cuisines: list[str]) -> tuple[str, str, tuple[str, ...]]:
    return (normalize_key(name), normalize_key(location), tuple(normalize_key(c) for c in cuisines))


def row_to_restaurant(row: dict[str, Any], restaurant_id: str) -> Optional[Restaurant]:
    name = normalize_text(_cell(row, "name"))
    location = normalize_text(_cell(row, "location"))
    if not name or not location:
        return None

    rating = parse_rating(_cell(row, "rate"))
    if rating is None:
        return None

    cost_for_two = parse_cost(_cell(row, "approx_cost(for two people)"))
    if cost_for_two is None:
        return None

    budget_band = cost_to_band(cost_for_two)
    if budget_band is None:
        return None

    cuisines = split_cuisines(_cell(row, "cuisines"))
    if not cuisines:
        return None

    listed_city = normalize_text(_cell(row, "listed_in(city)"))
    return Restaurant(
        id=restaurant_id,
        name=name,
        location=location,
        location_key=normalize_key(location),
        listed_city=listed_city,
        cuisines=cuisines,
        cuisine_keys=[normalize_key(c) for c in cuisines],
        rating=rating,
        votes=parse_votes(_cell(row, "votes")),
        cost_for_two=cost_for_two,
        budget_band=budget_band,
        rest_type=normalize_text(_cell(row, "rest_type")),
        online_order=parse_yes_no(_cell(row, "online_order")),
        book_table=parse_yes_no(_cell(row, "book_table")),
        dish_liked=normalize_text(_cell(row, "dish_liked")),
        listed_type=normalize_text(_cell(row, "listed_in(type)")),
    )


def _validate_columns(columns: list[str]) -> None:
    missing = [col for col in REQUIRED_COLUMNS if col not in columns]
    if missing:
        raise ValueError(
            f"Dataset {DATASET_ID!r} is missing required columns: {', '.join(missing)}"
        )


def _load_raw_rows(dataset_id: str) -> list[dict[str, Any]]:
    dataset = load_dataset(dataset_id)
    split_name = "train" if "train" in dataset else next(iter(dataset.keys()))
    split = dataset[split_name]
    _validate_columns(list(split.column_names))
    return [dict(row) for row in split]


def clean_rows(raw_rows: list[dict[str, Any]]) -> list[Restaurant]:
    """Clean, dedupe, and assign stable ids."""
    best_by_key: dict[tuple[str, str, tuple[str, ...]], Restaurant] = {}

    for index, row in enumerate(raw_rows, start=1):
        # Temporary id; rewritten after dedupe for stable r_1..r_n ordering.
        restaurant = row_to_restaurant(row, restaurant_id=f"tmp_{index}")
        if restaurant is None:
            continue
        key = _dedupe_key(restaurant.name, restaurant.location, restaurant.cuisines)
        existing = best_by_key.get(key)
        if existing is None or restaurant.votes > existing.votes:
            best_by_key[key] = restaurant

    restaurants: list[Restaurant] = []
    for index, restaurant in enumerate(best_by_key.values(), start=1):
        restaurants.append(restaurant.model_copy(update={"id": f"r_{index}"}))
    return restaurants


def write_cache(restaurants: list[Restaurant], cache_path: Path = DATA_CACHE_PATH) -> Path:
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    payload = [restaurant.model_dump() for restaurant in restaurants]
    tmp_path = cache_path.with_suffix(cache_path.suffix + ".tmp")
    tmp_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp_path.replace(cache_path)
    return cache_path


def run_ingestion(
    dataset_id: str = DATASET_ID,
    cache_path: Path = DATA_CACHE_PATH,
) -> list[Restaurant]:
    logger.info("Loading dataset %s", dataset_id)
    raw_rows = _load_raw_rows(dataset_id)
    restaurants = clean_rows(raw_rows)
    if not restaurants:
        raise RuntimeError(f"Ingestion produced zero restaurants from {dataset_id!r}")
    write_cache(restaurants, cache_path=cache_path)
    logger.info("Wrote %s restaurants to %s", len(restaurants), cache_path)
    return restaurants


def ensure_cache(
    dataset_id: str = DATASET_ID,
    cache_path: Path = DATA_CACHE_PATH,
) -> Path:
    if cache_path.is_file() and cache_path.stat().st_size > 0:
        try:
            data = json.loads(cache_path.read_text(encoding="utf-8"))
            if isinstance(data, list) and data:
                return cache_path
        except json.JSONDecodeError:
            logger.warning("Corrupt cache at %s; re-ingesting", cache_path)
    run_ingestion(dataset_id=dataset_id, cache_path=cache_path)
    return cache_path


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    restaurants = run_ingestion()
    print(f"Ingested {len(restaurants)} restaurants -> {DATA_CACHE_PATH}")


if __name__ == "__main__":
    main()
