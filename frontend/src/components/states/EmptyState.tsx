import type { Preferences } from "../../types";
import { capitalize } from "../../utils";
import { Button } from "../Button";
import { Chip } from "../Chip";
import { Icon } from "../Icon";

interface EmptyStateProps {
  prefs: Preferences;
  summary: string;
  onAdjust: () => void;
}

export function EmptyState({ prefs, summary, onAdjust }: EmptyStateProps) {
  const filters: { icon: string; text: string }[] = [
    { icon: "location_on", text: prefs.location.trim() || "Any area" },
    { icon: "payments", text: `${capitalize(prefs.budget)} budget` },
    { icon: "dinner_dining", text: prefs.cuisine.trim() || "Any cuisine" },
    { icon: "star", text: `${prefs.min_rating.toFixed(1)}+ rating` },
  ];
  if (prefs.additional_preferences) {
    filters.push({ icon: "notes", text: prefs.additional_preferences });
  }

  return (
    <div className="card state-panel state-panel--centered">
      <div className="state-badge" aria-hidden="true">
        <Icon name="search_off" />
      </div>
      <h3 className="state__title">No restaurants match these filters</h3>
      <p className="state__copy">{summary}</p>
      <div className="chip-row chip-row--center" aria-label="Active filters">
        {filters.map((filter) => (
          <Chip key={filter.icon}>
            <Icon name={filter.icon} />
            {filter.text}
          </Chip>
        ))}
      </div>
      <div className="state__actions">
        <Button variant="secondary" type="button" onClick={onAdjust}>
          Adjust filters
        </Button>
      </div>
    </div>
  );
}
