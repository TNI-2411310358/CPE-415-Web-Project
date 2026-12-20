import { useLocale } from "../locales/LocaleProvider.jsx";
import DeviceSummary from "../components/DeviceSummary.jsx";
import DeviceList from "../components/DeviceList.jsx";
import { useDeviceInventory } from "../services/deviceInventory.js";

export default function Dashboard() {
  const { text } = useLocale();
  const { devices, loadError, initialChecking } = useDeviceInventory();
  const needsAttention = devices?.filter(({ status }) => ["Warning", "Offline", "Unreachable"].includes(status));

  return (
    <main className="dashboard-page">
      <header>
        <h1>{text.nav.dashboard}</h1>
        <p>{text.dashboard.description}</p>
      </header>

      <DeviceSummary devices={devices} />
      {initialChecking && <p role="status">{text.devices.initialChecking}</p>}
      {devices && <DeviceList devices={devices} />}

      <section aria-labelledby="needs-attention-title">
        <header>
          <h2 id="needs-attention-title">{text.dashboard.attention}</h2>
          <a href="/devices">{text.dashboard.openList}</a>
        </header>

        {!devices && (loadError
          ? <p role="alert">{text.devices.loadFailed}</p>
          : <p role="status">{text.devices.loading}</p>)}
        {needsAttention?.length === 0 && <p>{text.dashboard.noAttention}</p>}
        {needsAttention?.length > 0 && (
          <ul>
            {needsAttention.map(({ id, name, location, status }) => (
              <li key={id}>
                <strong>{name}</strong>{" "}
                {location && <span>{location} </span>}
                <span data-status={status.toLowerCase()}>{text.devices[status.toLowerCase()]}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
