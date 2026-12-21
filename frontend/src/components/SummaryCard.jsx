export default function SummaryCard({ title, value, status, description }) {
  return (
    <article className="summary-card" data-status={status}>
      <h3 className="summary-card__title">{title}</h3>
      <p className="summary-card__value">{value}</p>
      {description && <p className="summary-card__description">{description}</p>}
    </article>
  );
}
