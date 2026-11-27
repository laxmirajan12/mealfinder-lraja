import type { Meta, Preferences, RecommendationResponse } from "./types";

export class ApiError extends Error {}

function detailFromError(data: unknown, status: number): string {
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => (item as { msg?: string }).msg ?? JSON.stringify(item))
      .join(" ");
  }
  if (status === 502 || status === 503) {
    return "The recommendation service failed. Please retry in a moment.";
  }
  return "Request failed. Check your inputs and try again.";
}

export async function postRecommendations(
  prefs: Preferences,
  signal?: AbortSignal
): Promise<RecommendationResponse> {
  let response: Response;
  try {
    response = await fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefs),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new ApiError(
      "Could not reach the API. Confirm the server is running, then retry."
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(detailFromError(data, response.status));
  }
  return data as RecommendationResponse;
}

export async function fetchMeta(signal?: AbortSignal): Promise<Meta | null> {
  try {
    const response = await fetch("/api/meta", { signal });
    if (!response.ok) return null;
    const data = (await response.json()) as Partial<Meta>;
    return {
      locations: data.locations ?? [],
      cuisines: data.cuisines ?? [],
    };
  } catch {
    // Suggestions are optional.
    return null;
  }
}
