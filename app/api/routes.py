"""HTTP routes for health, meta, and recommendations."""

from __future__ import annotations

import logging

from fastapi import APIRouter, HTTPException, Request

from app.api.schemas import RecommendationRequest, RecommendationResponse
from app.domain.grounding import GroundingError
from app.domain.models import Preferences
from app.services.llm import LLMConfigError, LLMError, is_configured
from app.services.recommender import recommend

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/api/meta")
def meta(request: Request) -> dict:
    """Return distinct locations and cuisines from the in-memory store."""
    restaurants = getattr(request.app.state, "restaurants", None) or []

    locations = sorted({r.location for r in restaurants if r.location})
    cuisines = sorted(
        {cuisine for r in restaurants for cuisine in r.cuisines if cuisine}
    )

    return {
        "locations": locations,
        "cuisines": cuisines,
        "location_count": len(locations),
        "cuisine_count": len(cuisines),
    }


@router.post("/api/recommendations", response_model=RecommendationResponse)
def recommendations(
    body: RecommendationRequest,
    request: Request,
) -> RecommendationResponse:
    """Filter the store, rank with the LLM, and return grounded cards."""
    if not is_configured():
        raise HTTPException(
            status_code=503,
            detail=(
                "LLM is not configured. Set LLM_API_KEY (or GROQ_API_KEY), "
                "LLM_BASE_URL, and LLM_MODEL to enable recommendations."
            ),
        )

    restaurants = getattr(request.app.state, "restaurants", None) or []
    preferences = Preferences(
        location=body.location,
        budget=body.budget,
        cuisine=body.cuisine,
        min_rating=body.min_rating,
        additional_preferences=body.additional_preferences or "",
    )

    try:
        result = recommend(preferences, restaurants)
    except LLMConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (LLMError, GroundingError) as exc:
        logger.warning("Recommendation pipeline failed: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="Recommendation failed. Please retry in a moment.",
        ) from exc

    return RecommendationResponse(
        summary=result.summary,
        candidate_count=result.candidate_count,
        recommendations=result.recommendations,
    )
