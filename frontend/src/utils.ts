import type { Budget } from "./types";

export const MAX_ADDITIONAL = 500;

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatNumber(value: number): string {
  return Number.isFinite(value) ? value.toLocaleString("en-IN") : String(value);
}

export function formatVotes(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(value);
}

export function budgetBand(cost: number): Budget {
  if (cost <= 500) return "low";
  if (cost <= 1500) return "medium";
  return "high";
}

export function ratingBand(rating: number): "high" | "mid" | "low" {
  if (rating >= 4) return "high";
  if (rating >= 3.5) return "mid";
  return "low";
}

export const BUDGET_HINTS: Record<Budget, string> = {
  low: "Low: ₹500 or less for two",
  medium: "Medium: ₹501–1,500 for two",
  high: "High: above ₹1,500 for two",
};
