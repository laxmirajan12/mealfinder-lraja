import type { ReactNode } from "react";

interface PillLabelProps {
  htmlFor?: string;
  dot?: "a" | "b" | "c" | "d" | "e" | "rainbow";
  required?: boolean;
  large?: boolean;
  as?: "label" | "legend" | "div";
  children: ReactNode;
}

export function PillLabel({
  htmlFor,
  required = false,
  as = "label",
  children,
}: PillLabelProps) {
  const content = (
    <>
      {children}
      {required && (
        <span className="required" aria-hidden="true">
          *
        </span>
      )}
    </>
  );

  if (as === "legend") return <legend className="field__label">{content}</legend>;
  if (as === "div") return <div className="field__label">{content}</div>;
  return (
    <label className="field__label" htmlFor={htmlFor}>
      {content}
    </label>
  );
}
