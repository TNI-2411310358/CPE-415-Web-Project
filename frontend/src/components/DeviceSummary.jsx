import { useLocale } from "../locales/LocaleProvider.jsx";
import SummaryCard from "./SummaryCard.jsx";

export default function DeviceSummary({ devices, loading }) {
  const { text } = useLocale();
  const counts = { total: devices?.length, online: 0, warning: 0, offline: 0 };
  let unknown = 0;
  for (const { status } of devices ?? []) {
    if (status === "Online") counts.online++;
    else if (status === "Warning") counts.warning++;
    else if (status === "Offline" || status === "Unreachable") counts.offline++;
    else unknown++;
  }
  return (
    <section aria-labelledby="health">
      <header className="health-heading">
        <h2 id="health">{text.dashboard.health}</h2>
        <small>{unknown > 0 && `${text.devices.unknown}: ${unknown} · `}{text.devices.checkInterval}</small>
      </header>
      <div className="metrics" aria-busy={loading}>
        {Object.entries(counts).map(([key, value]) => (
          <SummaryCard key={key} status={key} value={loading ? <span className="metric-placeholder" aria-hidden="true" /> : (devices ? value : "—")}
            title={text.devices[key]} description={text.dashboard[key]} />
        ))}
      </div>
    </section>
  );
}
