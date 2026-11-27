import type { ReactNode } from "react";

export type ChipTone =
  | "neutral"
  | "soft"
  | "c0"
  | "c1"
  | "c2"
  | "c3"
  | "c4"
  | "c5";

interface ChipProps {
  tone?: ChipTone;
  children: ReactNode;
}

/** Pill-shaped chip / badge / tag. Rainbow tones c0–c5 cycle on cuisine tags. */
export function Chip({ tone = "neutral", children }: ChipProps) {
  const toneClass =
    tone === "neutral" ? "" : tone === "soft" ? "chip--soft" : `chip--${tone}`;
  return <span className={`chip ${toneClass}`.trim()}>{children}</span>;
}

/** Pick the rainbow tone for the nth tag. */
export function toneAt(index: number): ChipTone {
  return `c${index % 6}` as ChipTone;
}
