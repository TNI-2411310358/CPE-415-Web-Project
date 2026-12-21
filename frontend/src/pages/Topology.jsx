import { useState } from "react";
import { useLocale } from "../locales/LocaleProvider.jsx";
import { useDeviceInventory } from "../services/deviceInventory.js";
import { readParents } from "../services/topology.js";
import DeviceCheckHistory from "../components/DeviceCheckHistory.jsx";
import { Skeleton } from "../components/Loading.jsx";
import router from "../assets/RouterIcon.svg";
import networkSwitch from "../assets/SwitchIcon.svg";
import wireless from "../assets/AccessPointIcon.svg";
import pc from "../assets/PcIcon.svg";

const icons = { Router: router, Switch: networkSwitch, "Access Point": wireless, Server: networkSwitch };

function Branch({ device, childrenById, onSelect }) {
  const { text } = useLocale();
  const children = childrenById.get(device.id);
  const status = device.status.toLowerCase();
  return (
    <li>
      <button className="map-node" onClick={() => onSelect(device)}>
        <img src={icons[device.type] ?? pc} alt={device.type} />
        <strong>{device.name}</strong>
        <span>{device.ipAddress}</span>
        <span className="badge" data-status={status}>{text.devices[status]}</span>
      </button>
      {children && <ul>
        {children.map((child) => (
          <Branch key={child.id} device={child} childrenById={childrenById} onSelect={onSelect} />
        ))}
      </ul>}
    </li>
  );
}

function NetworkMap({ devices }) {
  const { text } = useLocale();
  const [selected, setSelected] = useState(null);
  const parents = readParents(devices);
  const childrenById = new Map();
  for (const device of devices) {
    const parent = parents.get(device.id);
    if (!childrenById.has(parent)) childrenById.set(parent, []);
    childrenById.get(parent).push(device);
  }
  return (
    <div className="map-canvas">
      {!parents.size && <p>{text.topology.noLinks}</p>}
      <ul className="forest">
        {childrenById.get(undefined).map((device) => (
          <Branch key={device.id} device={device} childrenById={childrenById} onSelect={setSelected} />
        ))}
      </ul>
      {selected && <DeviceCheckHistory device={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

export default function Topology() {
  const { text } = useLocale();
  const { devices, loadError, initialChecking } = useDeviceInventory();
  return (
    <main className="workspace">
      <header>
        <h1>{text.nav.topology}</h1>
        <p>{text.topology.description}</p>
      </header>
      <section className="panel">
        <header className="panel-heading">
          <h2>{text.topology.title}</h2>
          <span className="tag">{text.topology.local}</span>
        </header>
        {initialChecking && <p role="status">{text.devices.initialChecking}</p>}
        <div className="map-layout">
          {loadError ? <p role="alert">{text.devices.loadFailed}</p>
            : !devices ? <Skeleton label={text.devices.loading} rows={5} />
            : devices.length ? <NetworkMap devices={devices} />
            : <div className="map-canvas"><p>{text.devices.empty}</p></div>}
          <aside>
            <strong>{text.topology.status}</strong>
            {["online", "warning", "offline", "unreachable", "unknown"].map((key) => (
              <span className="badge" key={key} data-status={key}>{text.devices[key]}</span>
            ))}
            <a href="/devices">{text.dashboard.openList}</a>
          </aside>
        </div>
      </section>
    </main>
  );
}
