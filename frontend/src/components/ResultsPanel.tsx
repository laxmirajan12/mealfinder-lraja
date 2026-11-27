import type { Preferences, ViewState } from "../types";
import { RestaurantCard } from "./RestaurantCard";
import { SummaryCard } from "./SummaryCard";
import { EmptyState } from "./states/EmptyState";
import { ErrorState } from "./states/ErrorState";
import { IdleState } from "./states/IdleState";
import { LoadingState } from "./states/LoadingState";

interface ResultsPanelProps {
  state: ViewState;
  onRetry: () => void;
  onAdjust: () => void;
  onSelectPreset: (prefs: Preferences) => void;
}

export function ResultsPanel({
  state,
  onRetry,
  onAdjust,
  onSelectPreset,
}: ResultsPanelProps) {
  const resultMeta =
    state.status === "success"
      ? `${state.data.recommendations.length} shown of ${state.data.candidate_count} matches`
      : state.status === "loading"
        ? "Searching dataset…"
        : "Grounded results";

  return (
    <section
      className="layout__results results"
      aria-labelledby="results-heading"
      aria-live="polite"
      aria-busy={state.status === "loading"}
    >
      <div className="section-head">
        <h2 id="results-heading" className="section-head__title">
          {state.status === "success" ? "Ranked restaurants" : "Recommendations"}
        </h2>
        <span className="section-head__meta">{resultMeta}</span>
      </div>

      {state.status === "idle" && <IdleState onSelectPreset={onSelectPreset} />}
      {state.status === "loading" && <LoadingState prefs={state.prefs} />}
      {state.status === "empty" && (
        <EmptyState prefs={state.prefs} summary={state.summary} onAdjust={onAdjust} />
      )}
      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={onRetry} />
      )}
      {state.status === "success" && (
        <div className="state--success">
          {state.data.summary && <SummaryCard summary={state.data.summary} />}
          <ol className="cards">
            {state.data.recommendations.map((restaurant, index) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                index={index}
              />
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
