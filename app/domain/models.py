from pydantic import BaseModel, Field


class Restaurant(BaseModel):
    id: str
    name: str
    location: str
    location_key: str
    listed_city: str
    cuisines: list[str] = Field(default_factory=list)
    cuisine_keys: list[str] = Field(default_factory=list)
    rating: float
    votes: int = 0
    cost_for_two: int
    budget_band: str
    rest_type: str = ""
    online_order: bool = False
    book_table: bool = False
    dish_liked: str = ""
    listed_type: str = ""


class Preferences(BaseModel):
    location: str = ""
    budget: str
    cuisine: str = ""
    min_rating: float = 0.0
    additional_preferences: str = ""


class GroundedRecommendation(BaseModel):
    id: str
    name: str
    cuisines: list[str] = Field(default_factory=list)
    rating: float
    votes: int = 0
    cost_for_two: int
    location: str
    rank: int
    explanation: str = ""


class RecommendationResult(BaseModel):
    summary: str
    candidate_count: int
    recommendations: list[GroundedRecommendation] = Field(default_factory=list)
