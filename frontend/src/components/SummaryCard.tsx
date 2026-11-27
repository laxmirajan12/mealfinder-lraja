import { Icon } from "./Icon";

interface SummaryCardProps {
  summary: string;
}

export function SummaryCard({ summary }: SummaryCardProps) {
  return (
    <div className="card summary-card">
      <span className="summary-card__bar rainbow-fill" aria-hidden="true" />
      <span className="summary-card__icon" aria-hidden="true">
        <Icon name="auto_awesome" filled />
      </span>
      <div className="summary-card__body">
        <p className="eyebrow eyebrow--accent">AI summary</p>
        <p className="summary-card__text">{summary}</p>
      </div>
    </div>
  );
}
