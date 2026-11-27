import { useRef, type Ref } from "react";

interface ComboInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  inputRef?: Ref<HTMLInputElement>;
}

const MAX_OPTIONS = 300;

/**
 * Text input backed by a datalist. A datalist only shows entries matching the
 * current text, which makes changing a prior pick feel locked. So the field
 * clears on focus (to show the full list) and restores the previous value if
 * the user leaves without choosing again.
 */
export function ComboInput({
  id,
  value,
  onChange,
  options,
  placeholder,
  invalid = false,
  describedBy,
  inputRef,
}: ComboInputProps) {
  const previous = useRef(value);
  const listId = `${id}-options`;

  return (
    <>
      <input
        id={id}
        ref={inputRef}
        className="input"
        type="text"
        autoComplete="off"
        list={listId}
        required
        value={value}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onFocus={() => {
          previous.current = value;
          if (value) onChange("");
        }}
        onBlur={() => {
          if (!value.trim() && previous.current) onChange(previous.current);
        }}
        onChange={(event) => {
          const next = event.target.value;
          if (next.trim()) previous.current = next;
          onChange(next);
        }}
      />
      <datalist id={listId}>
        {options.slice(0, MAX_OPTIONS).map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
    </>
  );
}
