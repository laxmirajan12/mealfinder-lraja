import type { ViewState } from "../types";
import { Chip } from "./Chip";
import { PillLabel } from "./PillLabel";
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
}

export function ResultsPanel({ state, onRetry, onAdjust }: ResultsPanelProps) {
  return (
    <section
      className="layout__results results"
      aria-live="polite"
      aria-busy={state.status === "loading"}
    >
      {state.status === "idle" && <IdleState />}
      {state.status === "loading" && <LoadingState prefs={state.prefs} />}
      {state.status === "empty" && (
        <EmptyState prefs={state.prefs} summary={state.summary} onAdjust={onAdjust} />
      )}
      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={onRetry} />
      )}
      {state.status === "success" && (
        <div className="state state--success">
          <SummaryCard summary={state.data.summary} />
          <div className="results-head">
            <PillLabel as="div" large dot="rainbow">
              Top picks
            </PillLabel>
            <Chip tone="soft">
              Based on {state.data.candidate_count} matching restaurants
            </Chip>
          </div>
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
