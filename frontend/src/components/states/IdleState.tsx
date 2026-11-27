import type { Preferences } from "../../types";

interface IdleStateProps {
  onSelectPreset: (prefs: Preferences) => void;
}

const PRESETS: { meta: string; title: string; sub: string; prefs: Preferences }[] = [
  {
    meta: "Indiranagar · Medium",
    title: "Date night in Indiranagar",
    sub: "Italian or Continental, 4.0+ rating, quiet dinner",
    prefs: {
      location: "Indiranagar",
      budget: "medium",
      cuisine: "Italian",
      min_rating: 4.0,
      additional_preferences: "Quiet ambiance good for a date night dinner",
    },
  },
  {
    meta: "Jayanagar · Low",
    title: "South Indian under ₹500",
    sub: "Fast service, 3.8+ rating, budget friendly",
    prefs: {
      location: "Jayanagar",
      budget: "low",
      cuisine: "South Indian",
      min_rating: 3.8,
      additional_preferences: "Quick service and classic breakfast or lunch",
    },
  },
  {
    meta: "Koramangala · High",
    title: "Group dinner in Koramangala",
    sub: "North Indian, 4.0+ rating, table booking",
    prefs: {
      location: "Koramangala",
      budget: "high",
      cuisine: "North Indian",
      min_rating: 4.0,
      additional_preferences: "Spacious seating for a family or group dinner",
    },
  },
];

export function IdleState({ onSelectPreset }: IdleStateProps) {
  return (
    <div className="card state-panel">
      <div>
        <p className="state__eyebrow">Quick start</p>
        <h3 className="state__title">Pick a preset or set your own filters</h3>
        <p className="state__copy" style={{ marginTop: "8px" }}>
          Choose a budget band and minimum rating on the left, or run one of these
          common Bangalore searches right now.
        </p>
      </div>

      <div className="idle-presets" aria-label="Sample Bangalore searches">
        {PRESETS.map((item) => (
          <button
            key={item.title}
            type="button"
            className="preset-card"
            onClick={() => onSelectPreset(item.prefs)}
          >
            <span className="preset-card__meta">{item.meta}</span>
            <span className="preset-card__title">{item.title}</span>
            <span className="preset-card__sub">{item.sub}</span>
          </button>
        ))}
      </div>

      <div className="idle-steps">
        <div className="idle-step">
          <span className="idle-step__num">01</span>
          <span className="idle-step__title">Structured filter first</span>
          <span className="idle-step__copy">
            Matches area, budget band, cuisine and rating floor in code.
          </span>
        </div>
        <div className="idle-step">
          <span className="idle-step__num">02</span>
          <span className="idle-step__title">Model ranks top 15</span>
          <span className="idle-step__copy">
            Compares only verified candidates against your dining notes.
          </span>
        </div>
        <div className="idle-step">
          <span className="idle-step__num">03</span>
          <span className="idle-step__title">Zero invented listings</span>
          <span className="idle-step__copy">
            Every name, price and rating comes straight from the dataset.
          </span>
        </div>
      </div>
    </div>
  );
}
