import { useEffect, useState, type FormEvent, type RefObject } from "react";
import type { Budget, Meta, Preferences } from "../types";
import { BUDGET_HINTS, MAX_ADDITIONAL } from "../utils";
import { Button } from "./Button";
import { ComboInput } from "./ComboInput";
import { CuisineInput, MAX_CUISINES } from "./CuisineInput";
import { PillLabel } from "./PillLabel";
import { RatingSlider } from "./RatingSlider";
import { SegmentedControl } from "./SegmentedControl";

interface PreferencesFormProps {
  meta: Meta;
  loading: boolean;
  locationRef: RefObject<HTMLInputElement | null>;
  preset?: Preferences | null;
  onSubmit: (prefs: Preferences) => void;
}

export function PreferencesForm({
  meta,
  loading,
  locationRef,
  preset,
  onSubmit,
}: PreferencesFormProps) {
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState<Budget>("medium");
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [cuisineDraft, setCuisineDraft] = useState("");
  const [minRating, setMinRating] = useState(3.5);
  const [additional, setAdditional] = useState("");

  useEffect(() => {
    if (!preset) return;
    setLocation(preset.location);
    setBudget(preset.budget);
    setCuisines(
      preset.cuisine
        ? preset.cuisine
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
            .slice(0, MAX_CUISINES)
        : []
    );
    setCuisineDraft("");
    setMinRating(preset.min_rating);
    setAdditional(preset.additional_preferences ?? "");
  }, [preset]);

  const length = additional.length;
  const counterTone =
    length >= MAX_ADDITIONAL
      ? " mono-pill--error"
      : length >= 450
        ? " mono-pill--warn"
        : "";

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const pending = cuisineDraft.trim();
    const allCuisines =
      pending && !cuisines.some((c) => c.toLowerCase() === pending.toLowerCase())
        ? [...cuisines, pending].slice(0, MAX_CUISINES)
        : cuisines;
    const cuisine = allCuisines.join(", ");

    const extra = additional.trim();
    onSubmit({
      location: location.trim(),
      budget,
      cuisine,
      min_rating: minRating,
      ...(extra ? { additional_preferences: extra.slice(0, MAX_ADDITIONAL) } : {}),
    });
  }

  return (
    <aside className="layout__form" aria-labelledby="prefs-heading">
      <div className="section-head">
        <h2 id="prefs-heading" className="section-head__title">
          Search filters
        </h2>
        <span className="section-head__meta">Required *</span>
      </div>

      <form className="card form" noValidate onSubmit={handleSubmit}>
        <div className="field">
          <PillLabel htmlFor="location">Neighborhood</PillLabel>
          <ComboInput
            id="location"
            inputRef={locationRef}
            value={location}
            onChange={setLocation}
            options={meta.locations}
            placeholder="e.g., Indiranagar, Koramangala"
          />
          <p className="field__hint">Optional. Leave blank to include all areas.</p>
        </div>

        <fieldset className="field fieldset">
          <PillLabel as="legend" required>
            Budget for two
          </PillLabel>
          <SegmentedControl name="budget" value={budget} onChange={setBudget} />
          <p className="field__hint">{BUDGET_HINTS[budget]}</p>
        </fieldset>

        <div className="field">
          <PillLabel htmlFor="cuisine">Cuisine</PillLabel>
          <CuisineInput
            id="cuisine"
            selected={cuisines}
            onSelectedChange={setCuisines}
            draft={cuisineDraft}
            onDraftChange={setCuisineDraft}
            options={meta.cuisines}
          />
          <p className="field__hint">Optional. Leave blank to search every cuisine.</p>
        </div>

        <div className="field">
          <div className="field__row">
            <PillLabel htmlFor="min_rating">Minimum rating</PillLabel>
            <span className="mono-pill">{minRating.toFixed(1)} / 5.0</span>
          </div>
          <RatingSlider id="min_rating" value={minRating} onChange={setMinRating} />
        </div>

        <div className="field">
          <div className="field__row">
            <PillLabel htmlFor="additional_preferences">Dining notes</PillLabel>
            <span className={`mono-pill${counterTone}`}>
              {length}/{MAX_ADDITIONAL}
            </span>
          </div>
          <textarea
            id="additional_preferences"
            className="input input--area"
            rows={3}
            maxLength={MAX_ADDITIONAL}
            value={additional}
            placeholder="e.g., quiet dinner for four, quick lunch, good desserts"
            onChange={(event) => setAdditional(event.target.value)}
          />
        </div>

        <Button type="submit" block loading={loading} arrow>
          {loading ? "Ranking matches…" : "Find restaurants"}
        </Button>
      </form>
    </aside>
  );
}
