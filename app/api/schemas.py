"""HTTP request and response models for the recommendation API."""

from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator

from app.domain.models import GroundedRecommendation


class RecommendationRequest(BaseModel):
    location: str = ""
    budget: Literal["low", "medium", "high"]
    cuisine: str = ""
    min_rating: float = Field(default=0.0, ge=0.0, le=5.0)
    additional_preferences: Optional[str] = Field(default=None, max_length=500)

    @field_validator("location", "cuisine", mode="before")
    @classmethod
    def _blank_to_empty(cls, value: object) -> object:
        if value is None:
            return ""
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("additional_preferences", mode="before")
    @classmethod
    def _blank_to_none(cls, value: object) -> object:
        if value is None:
            return None
        if isinstance(value, str):
            cleaned = value.strip()
            return cleaned or None
        return value


class RecommendationResponse(BaseModel):
    summary: str
    candidate_count: int
    recommendations: list[GroundedRecommendation] = Field(default_factory=list)
