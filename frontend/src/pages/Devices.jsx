import { canConnect, clearLinks, readParents, saveParent } from "../services/topology.js";
import { Skeleton } from "../components/Loading.jsx";
import { useLocale } from "../locales/LocaleProvider.jsx";
import DeviceList from "../components/DeviceList.jsx";
import NetworkDiscovery from "../components/NetworkDiscovery.jsx";
import { useRef, useState } from "react";
import { deviceRequest, mergeDeviceHealth, useDeviceInventory } from "../services/deviceInventory.js";

export default function Devices() {
  const { text } = useLocale();
  const deviceDialog = useRef(null);
  const deviceForm = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const { devices, setDevices, loadError, initialChecking } = useDeviceInventory();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const parents = readParents(devices ?? []);
  const [parent, setParent] = useState("");
  const [linkError, setLinkError] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [removeError, setRemoveError] = useState(false);

  function openDeviceForm(device, discoveredIp) {
    const form = deviceForm.current;
    form.reset();
    if (device) {
      for (const name of ["name", "type", "ipAddress", "location"]) {
        form.elements.namedItem(name).value = device[name];
      }
    }
    if (discoveredIp) form.elements.namedItem("ipAddress").value = discoveredIp;
    setEditingId(device?.id ?? null);
    setParent(String(parents.get(device?.id) ?? ""));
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
      try {
        saveParent(device.id, parent);
        setLinkError(false);
      } catch {
        setLinkError(true);
      }
    } catch (error) {
      const code = error.message;
      setSaveError(["duplicateIp", "invalidDevice", "notFound"].includes(code) ? code : "saveFailed");
    } finally {
      setSaving(false);
    }
  }

  async function removeDevice(device) {

    setRemoving(device.id);
    setRemoveError(false);
    try {
      await deviceRequest({ method: "DELETE" }, device.id);
      setDevices((current) => current.filter(({ id }) => id !== device.id));
      clearLinks(devices, device.id);
    } catch {
      setRemoveError(true);
    } finally {
      setRemoving(null);
    }
  }

  function updateHealth(results) {
    const checks = results.filter(({ device }) => device)
      .map(({ device, ip }) => ({ ...device, ipAddress: ip }));
    setDevices((current) => mergeDeviceHealth(current, checks));
  }

  return (
    <main className="container devices-page">
      <header className="toolbar">
        <div>
          <h1>{text.nav.devices}</h1>
          <p>{text.devices.description}</p>
        </div>
        <div className="actions">
          <NetworkDiscovery devices={devices} onScanComplete={updateHealth}
            onAddDiscovered={(ip) => openDeviceForm(null, ip)} />
          <button type="button" disabled={!devices} onClick={() => openDeviceForm()}>
            {text.devices.add}
          </button>
        </div>
      </header>
      {initialChecking && <p role="status">{text.devices.initialChecking}</p>}

      <dialog className="device-editor" ref={deviceDialog} aria-labelledby="device-dialog-title" onCancel={(event) => { if (saving) event.preventDefault(); }}>
        <h2 id="device-dialog-title">{editingId === null ? text.devices.add : text.devices.editDevice}</h2>

        <p>{editingId === null ? text.topology.addHint : text.topology.editHint}</p>
        <form ref={deviceForm} onSubmit={handleSaveDevice}>
          <div className="device-fields">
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

          </div>
          <label>{text.topology.connect}
            <select value={parent} disabled={saving} onChange={(event) => setParent(event.target.value)}>
              <option value="">{text.topology.none}</option>
              {devices?.filter(({ id }) => canConnect(parents, editingId, id)).map((entry) => (
                <option key={entry.id} value={entry.id}>{entry.name} · {entry.ipAddress}</option>
              ))}
            </select>
          </label>
          <small>{text.topology.hint}</small>
          <footer>
          <button className="secondary" type="button" disabled={saving} onClick={() => deviceDialog.current.close()}>
            {text.devices.cancel}
          </button>
          <button className="primary" type="submit" disabled={saving}>
            {saving ? text.devices.saving : editingId === null ? text.devices.add : text.devices.save}
          </button>
          </footer>
          {saveError && <p role="alert">{text.devices[saveError]}</p>}
        </form>
      </dialog>

      {linkError && <p role="alert">{text.topology.failed}</p>}
      {removeError && <p role="alert">{text.devices.removeFailed}</p>}
      {devices && <DeviceList devices={devices} parents={parents} onEdit={openDeviceForm} onRemove={removeDevice} removing={removing} />}
      {!devices && (loadError
        ? <p role="alert">{text.devices.loadFailed}</p>
        : <section className="inventory panel">
            <h2>{text.devices.list}</h2>
            <p>{text.devices.loading}</p>
            <Skeleton label={text.devices.loading} rows={5} />
          </section>)}
    </main>
  );
}
