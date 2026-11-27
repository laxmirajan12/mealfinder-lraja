"""One-off Groq smoke call: tiny candidate list -> parse JSON -> ground.

Usage (from project root, with .env configured):

    python -m scripts.smoke_llm
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

# Allow `python scripts/smoke_llm.py` as well as `python -m scripts.smoke_llm`.
ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.domain.grounding import apply
from app.domain.models import Preferences, Restaurant
from app.services.llm import is_configured, complete, parse_rankings_payload
from app.services.prompt import build


def main() -> int:
    if not is_configured():
        print(
            "LLM is not configured. Copy .env.example to .env and set LLM_API_KEY "
            "(Groq key from https://console.groq.com/keys)."
        )
        return 1

    candidates = [
        Restaurant(
            id="r_1",
            name="Jalsa",
            location="Banashankari",
            location_key="banashankari",
            listed_city="Basavanagudi",
            cuisines=["North Indian", "Mughlai", "Chinese"],
            cuisine_keys=["north indian", "mughlai", "chinese"],
            rating=4.1,
            votes=804,
            cost_for_two=800,
            budget_band="medium",
            rest_type="Casual Dining",
            online_order=True,
            book_table=True,
            dish_liked="Pasta, Biryani",
            listed_type="Dine-out",
        ),
        Restaurant(
            id="r_2",
            name="Spice Elephant",
            location="Banashankari",
            location_key="banashankari",
            listed_city="Basavanagudi",
            cuisines=["Chinese", "North Indian", "Thai"],
            cuisine_keys=["chinese", "north indian", "thai"],
            rating=4.1,
            votes=787,
            cost_for_two=800,
            budget_band="medium",
            rest_type="Casual Dining",
            online_order=True,
            book_table=False,
            dish_liked="Momos, Noodles",
            listed_type="Dine-out",
        ),
    ]
    preferences = Preferences(
        location="Banashankari",
        budget="medium",
        cuisine="Chinese",
        min_rating=4.0,
        additional_preferences="good for a casual dinner",
    )

    system, user = build(preferences, candidates, max_results=2)
    raw = complete(system, user)
    print("--- raw ---")
    print(raw)
    parsed = parse_rankings_payload(raw)
    print("--- parsed ---")
    print(json.dumps(parsed, indent=2))
    summary, grounded = apply(parsed, candidates, max_results=2)
    print("--- grounded ---")
    print("summary:", summary)
    for card in grounded:
        print(
            f"#{card.rank} {card.id} {card.name} rating={card.rating} "
            f"cost={card.cost_for_two} | {card.explanation}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
