import { useLocale } from "../locales/LocaleProvider.jsx";
import SummaryCard from "../components/SummaryCard.jsx";
import DeviceList from "../components/DeviceList.jsx";
import NetworkDiscovery from "../components/NetworkDiscovery.jsx";
import { useRef, useState } from "react";

const initialDevices = [
  {
    id: 1,
    name: "Router-Main",
    type: "Router",
    ipAddress: "192.168.1.1",
    status: "Online",
    location: "Network Core",
  },
  {
    id: 2,
    name: "Switch-05",
    type: "Switch",
    ipAddress: "192.168.1.50",
    status: "Warning",
    location: "Floor 3",
  },
  {
    id: 3,
    name: "AP-Guest",
    type: "Access Point",
    ipAddress: "192.168.2.100",
    status: "Offline",
    location: "Lobby",
  },
];

const summaryCards = [
  { title: "total", value: 248 },
  { title: "online", value: 235, status: "online" },
  { title: "warning", value: 8, status: "warning" },
  { title: "offline", value: 5, status: "offline" },
];

export default function Devices() {
  const { text } = useLocale();
  const addDeviceDialog = useRef(null);
  // TODO: Load the device list from the API when the page opens.
  // Express should return only the devices owned by the signed-in user.
  const [devices, setDevices] = useState(initialDevices);

  function handleAddDevice(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);

    const device = {
      id: crypto.randomUUID(),
      name: fields.get("name").trim(),
      type: fields.get("type"),
      ipAddress: fields.get("ipAddress").trim(),
      status: "Unknown",
      location: fields.get("location").trim(),
    };

    // TODO: Save through the API and add the server's saved device to the list.
    // Express should use the authenticated session to assign the device owner.
    setDevices((current) => [...current, device]);
    form.reset();
    addDeviceDialog.current.close();
  }

  return (
    <main className="devices-page">
      <h1>{text.nav.devices}</h1>
      <h2>{text.devices.description}</h2>
      <section className="device-summary" aria-label={text.devices.counts}>
        {summaryCards.map(({ title, value, status }) => (
          <SummaryCard
            key={title}
            title={text.devices[title]}
            value={value}
            status={status}
          />
        ))}
      </section>

      <button type="button" onClick={() => addDeviceDialog.current.showModal()}>
        {text.devices.add}
      </button>

      <dialog ref={addDeviceDialog} aria-labelledby="add-device-title">
        <h2 id="add-device-title">{text.devices.add}</h2>

        <form onSubmit={handleAddDevice}>
          <p>
            <label>
              {text.devices.name} <input name="name" required />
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
              {text.devices.managementIp} <input name="ipAddress" required />
            </label>
          </p>
          <p>
            <label>
              {text.devices.location} <input name="location" />
            </label>
          </p>

          <button type="button" onClick={() => addDeviceDialog.current.close()}>
            {text.devices.cancel}
          </button>
          <button type="submit">{text.devices.save}</button>
        </form>
      </dialog>

      <DeviceList devices={devices} />
      <NetworkDiscovery />
    </main>
  );
}
