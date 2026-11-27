import type { KeyboardEvent, Ref } from "react";
import { Chip, toneAt } from "./Chip";
import { Icon } from "./Icon";

export const MAX_CUISINES = 5;

const QUICK_CUISINES = ["North Indian", "South Indian", "Chinese", "Italian", "Cafe"];
const MAX_OPTIONS = 300;

interface CuisineInputProps {
  id: string;
  selected: string[];
  onSelectedChange: (next: string[]) => void;
  draft: string;
  onDraftChange: (value: string) => void;
  options: string[];
  invalid?: boolean;
  describedBy?: string;
  inputRef?: Ref<HTMLInputElement>;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Multi-select cuisine field. Picked cuisines show as removable chips; type and
 * press Enter or comma, choose a suggestion, or tap a quick pick to add more.
 */
export function CuisineInput({
  id,
  selected,
  onSelectedChange,
  draft,
  onDraftChange,
  options,
  invalid = false,
  describedBy,
  inputRef,
}: CuisineInputProps) {
  const full = selected.length >= MAX_CUISINES;
  const listId = `${id}-options`;
  const suggestions = options
    .filter((option) => !selected.some((item) => same(item, option)))
    .slice(0, MAX_OPTIONS);

  function add(raw: string) {
    const value = raw.trim();
    onDraftChange("");
    if (!value || full) return;
    if (selected.some((item) => same(item, value))) return;
    onSelectedChange([...selected, value]);
  }

  function remove(value: string) {
    onSelectedChange(selected.filter((item) => !same(item, value)));
  }

  function toggleQuick(name: string) {
    if (selected.some((item) => same(item, name))) remove(name);
    else add(name);
  }

  function handleChange(value: string, inputType: string | undefined) {
    // A trailing comma commits what was typed.
    if (value.includes(",")) {
      const parts = value.split(",");
      const rest = parts.pop() ?? "";
      let next = selected;
      for (const part of parts) {
        const item = part.trim();
        if (item && next.length < MAX_CUISINES && !next.some((s) => same(s, item))) {
          next = [...next, item];
        }
      }
      onSelectedChange(next);
      onDraftChange(rest.trimStart());
      return;
    }

    // Choosing a datalist suggestion is reported as a replacement, not typing.
    const picked =
      inputType !== "insertText" &&
      inputType !== "deleteContentBackward" &&
      inputType !== "deleteContentForward" &&
      options.some((option) => same(option, value));
    if (picked) {
      add(value);
      return;
    }
    onDraftChange(value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && draft.trim()) {
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && !draft && selected.length) {
      remove(selected[selected.length - 1]);
    }
  }

  return (
    <>
      {selected.length > 0 && (
        <ul className="tag-list" aria-label="Selected cuisines">
          {selected.map((item, index) => (
            <li key={item}>
              <Chip tone={toneAt(index)}>
                {item}
                <button
                  type="button"
                  className="chip__remove"
                  aria-label={`Remove ${item}`}
                  onClick={() => remove(item)}
                >
                  <Icon name="close" />
                </button>
              </Chip>
            </li>
          ))}
        </ul>
      )}

      <input
        id={id}
        ref={inputRef}
        className="input"
        type="text"
        autoComplete="off"
        list={listId}
        value={draft}
        placeholder={
          full
            ? `Up to ${MAX_CUISINES} cuisines`
            : selected.length
              ? "Add another cuisine…"
              : "e.g., North Indian, Italian"
        }
        readOnly={full}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) =>
          handleChange(
            event.target.value,
            (event.nativeEvent as InputEvent).inputType
          )
        }
        onKeyDown={handleKeyDown}
        onBlur={() => draft.trim() && add(draft)}
      />
      <datalist id={listId}>
        {suggestions.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
      <p className="field__hint">
        {selected.length}/{MAX_CUISINES} selected · press Enter or comma to add
      </p>

      <div className="chip-row" aria-label="Quick cuisine picks">
        {QUICK_CUISINES.map((name) => {
          const isSelected = selected.some((item) => same(item, name));
          return (
            <button
              key={name}
              type="button"
              className={`chip chip--pick${isSelected ? " is-selected" : ""}`}
              aria-pressed={isSelected}
              disabled={!isSelected && full}
              onClick={() => toggleQuick(name)}
            >
              {name}
            </button>
          );
        })}
      </div>
    </>
  );
}
