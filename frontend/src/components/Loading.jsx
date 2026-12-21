import patch from "../assets/Patch.svg";
import "../styles/loading.css";

export function Skeleton({ label, rows = 2 }) {
  return (
    <div className="skeleton" role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <div className="skeleton-row" key={i}><span /><span /><span /></div>
        ))}
      </div>
    </div>
  );
}

export function ScanActivity({ label, subnet }) {
  return (
    <div className="scan-activity" role="status">
      <div className="radar" aria-hidden="true">
        <img src={patch} alt="" />
      </div>
      <strong>{label}</strong>
      <span>{subnet}</span>
    </div>
  );
}
