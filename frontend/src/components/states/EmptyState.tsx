import type { Preferences } from "../../types";
import { capitalize } from "../../utils";
import { Button } from "../Button";
import { Chip, type ChipTone } from "../Chip";
import { Icon } from "../Icon";

interface EmptyStateProps {
  prefs: Preferences;
  summary: string;
  onAdjust: () => void;
}

export function EmptyState({ prefs, summary, onAdjust }: EmptyStateProps) {
  const filters: { icon: string; tone: ChipTone; text: string }[] = [
    { icon: "location_on", tone: "c0", text: prefs.location.trim() || "Any location" },
    { icon: "payments", tone: "c2", text: capitalize(prefs.budget) },
    { icon: "dinner_dining", tone: "c1", text: prefs.cuisine.trim() || "Any cuisine" },
    { icon: "star", tone: "c5", text: `${prefs.min_rating.toFixed(1)}+` },
  ];
  if (prefs.additional_preferences) {
    filters.push({ icon: "notes", tone: "c3", text: prefs.additional_preferences });
  }

  return (
    <div className="card state state--empty">
      <div className="state__orb state__orb--ring" aria-hidden="true">
        <span className="material-symbols-outlined">restaurant_menu</span>
        <span className="state__orb-badge material-symbols-outlined">search_off</span>
      </div>
      <h2 className="state__title">No restaurants match your preferences</h2>
      <p className="state__copy">{summary}</p>
      <p className="eyebrow">Your active filters</p>
      <div className="chip-row chip-row--center">
        {filters.map((filter) => (
          <Chip key={filter.icon} tone={filter.tone}>
            <Icon name={filter.icon} />
            {filter.text}
          </Chip>
        ))}
      </div>
      <div className="state__actions">
        <Button variant="secondary" type="button" onClick={onAdjust}>
          <Icon name="tune" />
          Adjust preferences
        </Button>
      </div>
    </div>
  );
}
