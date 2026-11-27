interface IconProps {
  name: string;
  filled?: boolean;
  className?: string;
}

/** Material Symbols glyph. Decorative by default. */
export function Icon({ name, filled = false, className = "" }: IconProps) {
  const classes = ["material-symbols-outlined", filled ? "filled" : "", className]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={classes} aria-hidden="true">
      {name}
    </span>
  );
}
