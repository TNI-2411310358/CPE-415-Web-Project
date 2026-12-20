import { useLocale } from "../locales/LocaleProvider.jsx";
import SummaryCard from "../components/SummaryCard.jsx";
import DeviceList from "../components/DeviceList.jsx";
import NetworkDiscovery from "../components/NetworkDiscovery.jsx";
import { useEffect, useRef, useState } from "react";

const summaryCards = [
  { title: "total" },
  { title: "unknown", status: "Unknown" },
  { title: "online", status: "Online" },
  { title: "warning", status: "Warning" },
  { title: "offline", status: "Offline" },
];

async function deviceRequest(options = {}) {
  const token = sessionStorage.getItem("nimsSessionToken");
  const response = await fetch("/api/devices", {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token ?? ""}` },
  });
  if (response.status === 401) {
    sessionStorage.removeItem("nimsSessionToken");
    window.location.replace("/");
    throw new Error("signIn");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.code ?? "requestFailed");
  return data;
}

export default function Devices() {
  const { text } = useLocale();
  const addDeviceDialog = useRef(null);
  const [devices, setDevices] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    deviceRequest({ signal: controller.signal })
      .then(setDevices)
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true);
      });
    return () => controller.abort();
  }, []);

  async function handleAddDevice(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSaving(true);
    setSaveError("");

    try {
      const device = await deviceRequest({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fields)),
      });
      setDevices((current) => [...current, device]);
      form.reset();
      addDeviceDialog.current.close();
    } catch (error) {
      const code = error.message;
      setSaveError(code === "duplicateIp" || code === "invalidDevice" ? code : "saveFailed");
    } finally {
      setSaving(false);
    }
  }

  function updateLastSeen(results) {
    const verified = new Map(results
      .filter(({ result, device }) => result === "reply" && device)
      .map(({ device }) => [device.id, device.lastSeenAt]));
    setDevices((current) => current?.map((device) =>
      verified.has(device.id) ? { ...device, lastSeenAt: verified.get(device.id) } : device,
    ) ?? null);
  }

  return (
    <main className="devices-page">
      <h1>{text.nav.devices}</h1>
      <h2>{text.devices.description}</h2>
      <section className="device-summary" aria-label={text.devices.counts}>
        {summaryCards.map(({ title, status }) => (
          <SummaryCard
            key={title}
            title={text.devices[title]}
            value={devices ? (status ? devices.filter((device) => device.status === status).length : devices.length) : "—"}
            status={status?.toLowerCase()}
          />
        ))}
      </section>

      <button type="button" disabled={!devices} onClick={() => {
        setSaveError("");
        addDeviceDialog.current.showModal();
      }}>
        {text.devices.add}
      </button>

      <dialog ref={addDeviceDialog} aria-labelledby="add-device-title" onCancel={(event) => { if (saving) event.preventDefault(); }}>
        <h2 id="add-device-title">{text.devices.add}</h2>

        <form onSubmit={handleAddDevice}>
          <p>
            <label>
              {text.devices.name} <input name="name" maxLength={100} required />
            </label>
          </p>
          <p>
            <label>
              {text.devices.type}{" "}
              <select name="type" required>
                <option value="">{text.devices.chooseType}</option>
                <option>Router</option>
                <option>Switch</option>
                <option>Server</option>
                <option>Access Point</option>
                <option value="Other">{text.devices.other}</option>
              </select>
            </label>
          </p>
          <p>
            <label>
              {text.devices.managementIp} <input name="ipAddress" maxLength={45} required />
            </label>
          </p>
          <p>
            <label>
              {text.devices.location} <input name="location" maxLength={150} />
            </label>
          </p>

          <button type="button" disabled={saving} onClick={() => addDeviceDialog.current.close()}>
            {text.devices.cancel}
          </button>
          <button type="submit" disabled={saving}>{saving ? text.devices.saving : text.devices.save}</button>
          {saveError && <p role="alert">{text.devices[saveError]}</p>}
        </form>
      </dialog>

      {devices && <DeviceList devices={devices} />}
      {!devices && (loadError
        ? <p role="alert">{text.devices.loadFailed}</p>
        : <p role="status">{text.devices.loading}</p>)}
      <NetworkDiscovery onScanComplete={updateLastSeen} />
    </main>
  );
}
