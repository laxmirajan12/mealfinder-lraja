"""Filter → prompt → LLM → ground orchestration."""

from __future__ import annotations

import logging
import time
from typing import Optional, Sequence

from app.config import MAX_RESULTS
from app.domain.filter import filter_candidates
from app.domain.grounding import GroundingError, apply as ground
from app.domain.models import Preferences, RecommendationResult, Restaurant
from app.services.llm import CompleteFn, LLMError, complete, is_configured, parse_rankings_payload
from app.services.prompt import build

logger = logging.getLogger(__name__)

PARSE_RETRY_HINT = (
    "\n\nReturn only a valid JSON object with keys "
    '"summary" and "rankings". No markdown fences or commentary.'
)


def _empty_result(preferences: Preferences) -> RecommendationResult:
    summary = (
        "No restaurants matched your preferences "
        f"(location={preferences.location!r}, budget={preferences.budget!r}, "
        f"cuisine={preferences.cuisine!r}, min_rating={preferences.min_rating}). "
        "Try a broader location, a different cuisine, a different budget band, "
        "or a lower minimum rating."
    )
    return RecommendationResult(
        summary=summary,
        candidate_count=0,
        recommendations=[],
    )


def recommend(
    preferences: Preferences,
    restaurants: Sequence[Restaurant],
    *,
    complete_fn: Optional[CompleteFn] = None,
    max_results: int = MAX_RESULTS,
) -> RecommendationResult:
    """
    Run the recommendation pipeline.

    Empty filter results skip the LLM. Callers that need HTTP status mapping
    should catch LLMError / GroundingError from this function.
    """
    started = time.perf_counter()
    candidates = filter_candidates(restaurants, preferences)
    candidate_count = len(candidates)

    if candidate_count == 0:
        latency_ms = int((time.perf_counter() - started) * 1000)
        logger.info(
            "recommendations location=%s budget=%s cuisine=%s "
            "candidate_count=%s latency_ms=%s outcome=empty_filter",
            preferences.location,
            preferences.budget,
            preferences.cuisine,
            candidate_count,
            latency_ms,
        )
        return _empty_result(preferences)

    llm_complete = complete_fn or complete
    if complete_fn is None and not is_configured():
        # Surface a clear config failure before any provider call.
        from app.services.llm import LLMConfigError

        raise LLMConfigError(
            "LLM is not configured. Set LLM_API_KEY (or GROQ_API_KEY) before "
            "requesting recommendations."
        )

    system, user = build(preferences, list(candidates), max_results=max_results)
    raw = llm_complete(system, user)
    try:
        parsed = parse_rankings_payload(raw)
    except LLMError:
        logger.warning("LLM JSON parse failed; retrying once")
        raw = llm_complete(system, user + PARSE_RETRY_HINT)
        parsed = parse_rankings_payload(raw)

    summary, grounded = ground(parsed, candidates, max_results=max_results)
    if not summary:
        summary = (
            f"Found {len(grounded)} recommendation(s) matching "
            f"{preferences.cuisine} in {preferences.location}."
        )

    latency_ms = int((time.perf_counter() - started) * 1000)
    logger.info(
        "recommendations location=%s budget=%s cuisine=%s "
        "candidate_count=%s result_count=%s latency_ms=%s outcome=ok",
        preferences.location,
        preferences.budget,
        preferences.cuisine,
        candidate_count,
        len(grounded),
        latency_ms,
    )
    return RecommendationResult(
        summary=summary,
        candidate_count=candidate_count,
        recommendations=grounded,
    )
