export type Budget = "low" | "medium" | "high";

export interface Preferences {
  location: string;
  budget: Budget;
  cuisine: string;
  min_rating: number;
  additional_preferences?: string;
}

export interface Recommendation {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  votes: number;
  cost_for_two: number;
  location: string;
  rank: number;
  explanation: string;
}

export interface RecommendationResponse {
  summary: string;
  candidate_count: number;
  recommendations: Recommendation[];
}

export interface Meta {
  locations: string[];
  cuisines: string[];
}

export type ViewState =
  | { status: "idle" }
  | { status: "loading"; prefs: Preferences }
  | { status: "success"; prefs: Preferences; data: RecommendationResponse }
  | { status: "empty"; prefs: Preferences; summary: string }
  | { status: "error"; message: string };
