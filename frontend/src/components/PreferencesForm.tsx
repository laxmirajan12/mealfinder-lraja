import { useRef, useState, type FormEvent, type RefObject } from "react";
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
  const [locationError, setLocationError] = useState(false);
  const [cuisineError, setCuisineError] = useState(false);
  const cuisineRef = useRef<HTMLInputElement | null>(null);

  const length = additional.length;
  const counterTone =
    length >= MAX_ADDITIONAL
      ? " value-pill--error"
      : length >= 450
        ? " value-pill--warn"
        : "";

  function handleLocation(value: string) {
    setLocation(value);
    if (value.trim()) setLocationError(false);
  }

  function handleCuisines(next: string[]) {
    setCuisines(next);
    if (next.length) setCuisineError(false);
  }

  function handleCuisineDraft(value: string) {
    setCuisineDraft(value);
    if (value.trim()) setCuisineError(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedLocation = location.trim();

    // Include any half-typed cuisine so nothing the user entered is dropped.
    const pending = cuisineDraft.trim();
    const allCuisines =
      pending && !cuisines.some((c) => c.toLowerCase() === pending.toLowerCase())
        ? [...cuisines, pending].slice(0, MAX_CUISINES)
        : cuisines;
    const cuisine = allCuisines.join(", ");

    setLocationError(!trimmedLocation);
    setCuisineError(!cuisine);
    if (!trimmedLocation) {
      locationRef.current?.focus();
      return;
    }
    if (!cuisine) {
      cuisineRef.current?.focus();
      return;
    }

    const extra = additional.trim();
    onSubmit({
      location: trimmedLocation,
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
          <PillLabel htmlFor="location" dot="a" required>
            Location
          </PillLabel>
          <ComboInput
            id="location"
            inputRef={locationRef}
            value={location}
            onChange={handleLocation}
            options={meta.locations}
            placeholder="e.g., Koramangala, Bangalore"
            invalid={locationError}
            describedBy="location-error"
          />
          {locationError && (
            <p className="field__error" id="location-error" role="alert">
              Please enter a location.
            </p>
          )}
        </div>

        <fieldset className="field fieldset">
          <PillLabel as="legend" dot="b" required>
            Budget
          </PillLabel>
          <SegmentedControl name="budget" value={budget} onChange={setBudget} />
          <p className="field__hint">{BUDGET_HINTS[budget]}</p>
        </fieldset>

        <div className="field">
          <PillLabel htmlFor="cuisine" dot="c" required>
            Cuisine
          </PillLabel>
          <CuisineInput
            id="cuisine"
            inputRef={cuisineRef}
            selected={cuisines}
            onSelectedChange={handleCuisines}
            draft={cuisineDraft}
            onDraftChange={handleCuisineDraft}
            options={meta.cuisines}
            invalid={cuisineError}
            describedBy="cuisine-error"
          />
          {cuisineError && (
            <p className="field__error" id="cuisine-error" role="alert">
              Please enter at least one cuisine.
            </p>
          )}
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
