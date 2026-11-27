import { useState, type FormEvent, type RefObject } from "react";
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
  onSubmit: (prefs: Preferences) => void;
}

export function PreferencesForm({
  meta,
  loading,
  locationRef,
  onSubmit,
}: PreferencesFormProps) {
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState<Budget>("medium");
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [cuisineDraft, setCuisineDraft] = useState("");
  const [minRating, setMinRating] = useState(3.5);
  const [additional, setAdditional] = useState("");

  const length = additional.length;
  const counterTone =
    length >= MAX_ADDITIONAL
      ? " value-pill--error"
      : length >= 450
        ? " value-pill--warn"
        : "";

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    // Include any half-typed cuisine so nothing the user entered is dropped.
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
      <div className="pill-label pill-label--lg">
        <span className="dot dot--rainbow" aria-hidden="true" />
        <h2 id="prefs-heading">Your preferences</h2>
      </div>

      <form className="card form" noValidate onSubmit={handleSubmit}>
        <div className="field">
          <PillLabel htmlFor="location" dot="a">
            Location
          </PillLabel>
          <ComboInput
            id="location"
            inputRef={locationRef}
            value={location}
            onChange={setLocation}
            options={meta.locations}
            placeholder="e.g., Koramangala, Bangalore"
          />
          <p className="field__hint">Optional. Leave blank to search every area.</p>
        </div>

        <fieldset className="field fieldset">
          <PillLabel as="legend" dot="b" required>
            Budget
          </PillLabel>
          <SegmentedControl name="budget" value={budget} onChange={setBudget} />
          <p className="field__hint">{BUDGET_HINTS[budget]}</p>
        </fieldset>

        <div className="field">
          <PillLabel htmlFor="cuisine" dot="c">
            Cuisine
          </PillLabel>
          <CuisineInput
            id="cuisine"
            selected={cuisines}
            onSelectedChange={setCuisines}
            draft={cuisineDraft}
            onDraftChange={setCuisineDraft}
            options={meta.cuisines}
          />
          <p className="field__hint">
            Optional. Leave blank to include every restaurant.
          </p>
        </div>

        <div className="field">
          <div className="field__row">
            <PillLabel htmlFor="min_rating" dot="d">
              Minimum rating
            </PillLabel>
            <span className="value-pill">{minRating.toFixed(1)}</span>
          </div>
          <RatingSlider id="min_rating" value={minRating} onChange={setMinRating} />
        </div>

        <div className="field">
          <div className="field__row">
            <PillLabel htmlFor="additional_preferences" dot="e">
              Additional preferences
            </PillLabel>
            <span className={`value-pill value-pill--sm${counterTone}`}>
              {length} / {MAX_ADDITIONAL}
            </span>
          </div>
          <textarea
            id="additional_preferences"
            className="input input--area"
            rows={3}
            maxLength={MAX_ADDITIONAL}
            value={additional}
            placeholder="e.g., Rooftop seating, quiet ambiance, vegan options…"
            onChange={(event) => setAdditional(event.target.value)}
          />
        </div>

        <Button type="submit" block loading={loading}>
          {loading ? "Finding picks…" : "Find restaurants"}
        </Button>
      </form>
    </aside>
  );
}
