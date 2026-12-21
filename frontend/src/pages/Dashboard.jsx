import { Skeleton } from "../components/Loading.jsx";
import { useLocale } from "../locales/LocaleProvider.jsx";
import DeviceSummary from "../components/DeviceSummary.jsx";
import { useDeviceInventory } from "../services/deviceInventory.js";
import patch from "../assets/Patch.svg";

function Panel({ title, description, href, action, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <p>{description}</p>
      <div>{children}</div>
      <a href={href}>{action} →</a>
    </section>
  );
}

export default function Dashboard({ modules = null }) {
  const { text } = useLocale();
  const labels = text.dashboard;
  const { devices, loadError, initialChecking } = useDeviceInventory();
  const issues = devices?.filter(({ status }) => ["Warning", "Offline", "Unreachable"].includes(status));

  return (
    <main className="container dashboard-page">
      <header className="hero">
        <div>
          <strong>NIMS &nbsp;/&nbsp; NETWORK OPERATIONS</strong>
          <h1>{labels.heading}</h1>
          <p>{labels.description}</p>
          <div className="actions">
            <a className="button" href="/devices#scan">{text.discovery.scan}</a>
            <a className="button secondary" href="/topology">{labels.topology}</a>
          </div>
        </div>
        <div className="patch"><img src={patch} alt="Patch" /></div>
      </header>
      <DeviceSummary devices={devices} loading={!devices && !loadError} />
      {initialChecking && <p role="status">{text.devices.initialChecking}</p>}
      <div className="modules">
        <Panel title={labels.attention} description={labels.issues} href="/devices" action={labels.openList}>
          {loadError && <p role="alert">{text.devices.loadFailed}</p>}
          {!devices && !loadError && <Skeleton label={text.devices.loading} />}
          {issues?.length === 0 && <p>{devices.length ? labels.noAttention : text.devices.empty}</p>}
          {issues?.slice(0, 2).map(({ id, name, location, type, status }) => (
            <div className="issue" key={id}>
              <a href={`/devices?device=${id}`}>{name}</a>
              <span>{[location, type === "Other" ? text.devices.other : type].filter(Boolean).join(" · ")}</span>
              <b data-status={status.toLowerCase()}>{text.devices[status.toLowerCase()]}</b>
            </div>
          ))}
        </Panel>
        <Panel title={labels.discovery} description={labels.review} href="/devices#scan" action={text.discovery.scan}>
          <h3>{labels.discover}</h3>
          <p>{text.discovery.authorized}</p>
        </Panel>
        {modules}
      </div>
    </main>
  );
}
