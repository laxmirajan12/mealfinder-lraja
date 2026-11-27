import type { CSSProperties } from "react";

interface RatingSliderProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
}

/** 0–5 slider in 0.1 steps; the rainbow track fills up to the current value. */
export function RatingSlider({ id, value, onChange }: RatingSliderProps) {
  const style = { "--fill": `${(value / 5) * 100}%` } as CSSProperties;

  return (
    <>
      <input
        id={id}
        className="rating-slider"
        type="range"
        min={0}
        max={5}
        step={0.1}
        value={value}
        style={style}
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className="rating-scale" aria-hidden="true">
        <span>0.0</span>
        <span>2.5</span>
        <span>5.0</span>
      </div>
    </>
  );
}
