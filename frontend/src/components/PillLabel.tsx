import type { ReactNode } from "react";

interface PillLabelProps {
  htmlFor?: string;
  /** Which rainbow dot to show: a–e, or "rainbow". */
  dot?: "a" | "b" | "c" | "d" | "e" | "rainbow";
  required?: boolean;
  large?: boolean;
  as?: "label" | "legend" | "div";
  children: ReactNode;
}

/** Pill-shaped form label with a rainbow dot. */
export function PillLabel({
  htmlFor,
  dot = "a",
  required = false,
  large = false,
  as = "label",
  children,
}: PillLabelProps) {
  const className = `pill-label${large ? " pill-label--lg" : ""}`;
  const content = (
    <>
      <span className={`dot dot--${dot}`} aria-hidden="true" />
      {children}
      {required && (
        <span className="required" aria-hidden="true">
          *
        </span>
      )}
    </>
  );

  if (as === "legend") return <legend className={className}>{content}</legend>;
  if (as === "div") return <div className={className}>{content}</div>;
  return (
    <label className={className} htmlFor={htmlFor}>
      {content}
    </label>
  );
}
