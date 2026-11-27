import type { ReactNode } from "react";

export type ChipTone = "neutral" | "soft" | "accent" | "c0" | "c1" | "c2" | "c3" | "c4" | "c5";

interface ChipProps {
  tone?: ChipTone;
  children: ReactNode;
}

/** Neutral editorial chip. Legacy c0-c5 map cleanly to neutral surface so no rainbow noise appears. */
export function Chip({ tone = "neutral", children }: ChipProps) {
  const toneClass =
    tone === "soft" ? "chip--soft" : tone === "accent" ? "chip--accent" : "";
  return <span className={`chip ${toneClass}`.trim()}>{children}</span>;
}

export function toneAt(_index: number): ChipTone {
  return "neutral";
}
