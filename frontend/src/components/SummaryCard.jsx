export default function SummaryCard({ title, value, status, description }) {
  return (
    <article className="summary-card">
      <h2 className="summary-card__title">{title}</h2>
      <p className="summary-card__value" data-status={status}>{value}</p>
      {description && <p className="summary-card__description">{description}</p>}
    </article>
  );
}
