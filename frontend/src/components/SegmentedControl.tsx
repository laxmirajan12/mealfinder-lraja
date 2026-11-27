import type { Budget } from "../types";

interface SegmentedControlProps {
  name: string;
  value: Budget;
  onChange: (value: Budget) => void;
}

const OPTIONS: { value: Budget; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

/** Pill-shaped radio group; the active segment takes its budget color. */
export function SegmentedControl({ name, value, onChange }: SegmentedControlProps) {
  return (
    <div className="segmented" role="radiogroup" aria-label="Budget">
      {OPTIONS.map((option) => {
        const id = `${name}-${option.value}`;
        return (
          <FragmentOption
            key={option.value}
            id={id}
            name={name}
            option={option}
            checked={value === option.value}
            onChange={onChange}
          />
        );
      })}
    </div>
  );
}

interface FragmentOptionProps {
  id: string;
  name: string;
  option: { value: Budget; label: string };
  checked: boolean;
  onChange: (value: Budget) => void;
}

// The radio input must immediately precede its label for the CSS sibling selector.
function FragmentOption({ id, name, option, checked, onChange }: FragmentOptionProps) {
  return (
    <>
      <input
        className="segmented__input"
        type="radio"
        name={name}
        id={id}
        value={option.value}
        checked={checked}
        onChange={() => onChange(option.value)}
      />
      <label
        className={`segmented__option segmented__option--${option.value}`}
        htmlFor={id}
      >
        {option.label}
      </label>
    </>
  );
}
