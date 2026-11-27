import type { Preferences } from "../../types";
import { Icon } from "../Icon";

interface LoadingStateProps {
  prefs: Preferences;
}

const SKELETONS = [
  { title: "sk--w66", sub: "sk--w33", chips: 3, last: "sk--w83" },
  { title: "sk--w50", sub: "sk--w40", chips: 2, last: "sk--w66" },
  { title: "sk--w66", sub: "sk--w33", chips: 3, last: "sk--w50" },
];

function SkeletonCard({
  title,
  sub,
  chips,
  last,
}: (typeof SKELETONS)[number]) {
  return (
    <div className="card skeleton">
      <div className="skeleton__head">
        <span className="sk sk--circle" />
        <span className="skeleton__lines">
          <span className={`sk sk--bar ${title}`} />
          <span className={`sk sk--bar sk--sm ${sub}`} />
        </span>
      </div>
      <div className="skeleton__chips">
        {Array.from({ length: chips }, (_, i) => (
          <span key={i} className="sk sk--chip" />
        ))}
      </div>
      <span className="sk sk--bar sk--sm sk--w100" />
      <span className={`sk sk--bar sk--sm ${last}`} />
    </div>
  );
}

function rankingLabel(prefs: Preferences): string {
  const cuisine = prefs.cuisine.trim();
  const location = prefs.location.trim();
  if (cuisine && location) return `Ranking top ${cuisine} spots in ${location}…`;
  if (cuisine) return `Ranking top ${cuisine} spots…`;
  if (location) return `Ranking top spots in ${location}…`;
  return "Ranking top spots for your budget…";
}

export function LoadingState({ prefs }: LoadingStateProps) {
  return (
    <div className="state state--loading">
      <div className="loading-head">
        <Icon name="auto_awesome" className="pulse" />
        <span className="loading-head__title">{rankingLabel(prefs)}</span>
        <span className="loading-head__sub">
          Filtering the dataset, then ranking with the model
        </span>
      </div>
      <div className="skeleton-list" aria-hidden="true">
        {SKELETONS.map((skeleton, index) => (
          <SkeletonCard key={index} {...skeleton} />
        ))}
      </div>
    </div>
  );
}
