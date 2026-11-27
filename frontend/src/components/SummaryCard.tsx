interface SummaryCardProps {
  summary: string;
}

export function SummaryCard({ summary }: SummaryCardProps) {
  return (
    <div className="summary-card">
      <p className="summary-card__eyebrow">Overview</p>
      <p className="summary-card__text">{summary}</p>
    </div>
  );
}
