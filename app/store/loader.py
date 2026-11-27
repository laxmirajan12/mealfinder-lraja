"""Load the processed restaurant cache into memory."""

from __future__ import annotations

import json
from pathlib import Path

from app.config import DATA_CACHE_PATH
from app.domain.models import Restaurant


def load_restaurants(cache_path: Path = DATA_CACHE_PATH) -> list[Restaurant]:
    if not cache_path.is_file():
        raise FileNotFoundError(f"Restaurant cache not found: {cache_path}")

    raw = json.loads(cache_path.read_text(encoding="utf-8"))
    if not isinstance(raw, list):
        raise ValueError(f"Restaurant cache must be a JSON list: {cache_path}")
    if not raw:
        raise ValueError(f"Restaurant cache is empty: {cache_path}")

    return [Restaurant.model_validate(item) for item in raw]
