import { useLocale } from "../locales/LocaleProvider.jsx";
import DeviceSummary from "../components/DeviceSummary.jsx";
import DeviceList from "../components/DeviceList.jsx";
import NetworkDiscovery from "../components/NetworkDiscovery.jsx";
import { useRef, useState } from "react";
import { deviceRequest, useDeviceInventory } from "../services/deviceInventory.js";

export default function Devices() {
  const { text } = useLocale();
  const deviceDialog = useRef(null);
  const deviceForm = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const { devices, setDevices, loadError, initialChecking } = useDeviceInventory();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  function openDeviceForm(device) {
    const form = deviceForm.current;
    form.reset();
    if (device) {
      for (const name of ["name", "type", "ipAddress", "location"]) {
        form.elements.namedItem(name).value = device[name];
      }
    }
    setEditingId(device?.id ?? null);
    setSaveError("");
    deviceDialog.current.showModal();
  }

  async function handleSaveDevice(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSaving(true);
    setSaveError("");

    try {
      const device = await deviceRequest({
        method: editingId === null ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fields)),
      }, editingId ?? undefined);
      setDevices((current) => editingId === null
        ? [...current, device]
        : current.map((entry) => entry.id === editingId ? device : entry));
      deviceDialog.current.close();
    } catch (error) {
      const code = error.message;
      setSaveError(["duplicateIp", "invalidDevice", "notFound"].includes(code) ? code : "saveFailed");
    } finally {
      setSaving(false);
    }
  }

  function updateLastSeen(results) {
    const verified = new Map(results
      .filter(({ result, device }) => result === "reply" && device)
      .map(({ device, ip }) => [device.id, { ip, status: device.status, lastSeenAt: device.lastSeenAt }]));
    setDevices((current) => current?.map((device) => {
      const reply = verified.get(device.id);
      return reply?.ip === device.ipAddress && (!device.lastSeenAt || reply.lastSeenAt > device.lastSeenAt)
        ? { ...device, status: reply.status, lastSeenAt: reply.lastSeenAt }
        : device;
    }) ?? null);
  }

  return (
    <main className="devices-page">
      <h1>{text.nav.devices}</h1>
      <h2>{text.devices.description}</h2>
      <DeviceSummary devices={devices} />
      {initialChecking && <p role="status">{text.devices.initialChecking}</p>}

      <button type="button" disabled={!devices} onClick={() => openDeviceForm()}>
        {text.devices.add}
      </button>

      <dialog ref={deviceDialog} aria-labelledby="device-dialog-title" onCancel={(event) => { if (saving) event.preventDefault(); }}>
        <h2 id="device-dialog-title">{editingId === null ? text.devices.add : text.devices.editDevice}</h2>

        <form ref={deviceForm} onSubmit={handleSaveDevice}>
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

          <button type="button" disabled={saving} onClick={() => deviceDialog.current.close()}>
            {text.devices.cancel}
          </button>
          <button type="submit" disabled={saving}>{saving ? text.devices.saving : text.devices.save}</button>
          {saveError && <p role="alert">{text.devices[saveError]}</p>}
        </form>
      </dialog>

      {devices && <DeviceList devices={devices} onEdit={openDeviceForm} />}
      {!devices && (loadError
        ? <p role="alert">{text.devices.loadFailed}</p>
        : <p role="status">{text.devices.loading}</p>)}
      <NetworkDiscovery onScanComplete={updateLastSeen} />
    </main>
  );
}
