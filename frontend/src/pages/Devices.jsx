import SummaryCard from "../components/SummaryCard.jsx";
import DeviceList from "../components/DeviceList.jsx";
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
  { title: "Total Devices", value: 248 },
  { title: "Online", value: 235, status: "online" },
  { title: "Warning", value: 8, status: "warning" },
  { title: "Offline", value: 5, status: "offline" },
];

export default function Devices() {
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
      <h1>Devices</h1>
      <h2>Manage and monitor all Network Devices</h2>
      <section className="device-summary" aria-label="Device counts">
        {summaryCards.map(({ title, value, status }) => (
          <SummaryCard
            key={title}
            title={title}
            value={value}
            status={status}
          />
        ))}
      </section>

      <button type="button" onClick={() => addDeviceDialog.current.showModal()}>
        Add Device
      </button>

      <dialog ref={addDeviceDialog} aria-labelledby="add-device-title">
        <h2 id="add-device-title">Add Device</h2>

        <form onSubmit={handleAddDevice}>
          <p>
            <label>
              Device name <input name="name" required />
            </label>
          </p>
          <p>
            <label>
              Type{" "}
              <select name="type" required>
                <option value="">Choose a type</option>
                <option>Router</option>
                <option>Switch</option>
                <option>Server</option>
                <option>Access Point</option>
                <option>Other</option>
              </select>
            </label>
          </p>
          <p>
            <label>
              Management IP <input name="ipAddress" required />
            </label>
          </p>
          <p>
            <label>
              Location <input name="location" />
            </label>
          </p>

          <button type="button" onClick={() => addDeviceDialog.current.close()}>
            Cancel
          </button>
          <button type="submit">Save device</button>
        </form>
      </dialog>

      <DeviceList devices={devices} />
    </main>
  );
}
