import DeviceDetails from "./DeviceDetails.jsx";
import { useState } from "react";
import DeviceCheckHistory from "./DeviceCheckHistory.jsx";
import { createDateTimeFormatter } from "../services/dateTime.js";
import { useLocale } from "../locales/LocaleProvider.jsx";

const statusLabels = { Online: "online", Warning: "warning", Offline: "offline", Unknown: "unknown", Unreachable: "unreachable" };

export default function DeviceList({ devices, parents, onEdit, onRemove, removing }) {
  const { language, text } = useLocale();
  const clock = createDateTimeFormatter(language);
  const [historyDevice, setHistoryDevice] = useState(null);
  const [details, setDetails] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("device");
    return id ? { id: Number(id) } : null;
  });
  const selected = devices.find(({ id }) => id === details?.id);
  return (
    <section className="inventory panel">
      <h2>{text.devices.list}</h2>
      <p>{text.devices.total} · {devices.length}</p>
      <table>
        <thead>
          <tr>
            <th scope="col">{text.devices.device}</th>
            <th scope="col">{text.devices.type}</th>
            <th scope="col">{text.devices.ip}</th>
            <th scope="col">{text.devices.status}</th>
            <th scope="col">{text.devices.location}</th>
            <th scope="col">{text.devices.lastChecked}</th>
            <th scope="col">{text.devices.lastReply}</th>
            {onEdit && <th scope="col" aria-label={text.devices.actions} />}
          </tr>
        </thead>
        <tbody>
          {devices.length === 0 && (
            <tr><td colSpan={onEdit ? 8 : 7}>{text.devices.empty}</td></tr>
          )}
          {devices.map((device) => (
            <tr key={device.id}>
              <th scope="row">
                <button className="link" onClick={() => setDetails({ id: device.id })}>{device.name}</button>
              </th>
              <td data-label={text.devices.type}>{device.type === "Other" ? text.devices.other : device.type}</td>
              <td data-label={text.devices.ip}>{device.ipAddress}</td>
              <td data-label={text.devices.status} data-status={device.status.toLowerCase()}>{Object.hasOwn(statusLabels, device.status) ? text.devices[statusLabels[device.status]] : device.status}</td>
              <td data-label={text.devices.location}>{device.location}</td>
              <td data-label={text.devices.lastChecked}>
                {device.lastCheckedAt ? clock.format(new Date(device.lastCheckedAt)) : "—"}
                {device.lastCheckResult === "check_error" && <> · {text.discovery.check_error}</>}
              </td>
              <td data-label={text.devices.lastReply}>{device.lastSeenAt ? clock.format(new Date(device.lastSeenAt)) : "—"}</td>
              {onEdit && <td>
                <details name="device-actions">
                  <summary aria-label={`${text.devices.actions} · ${device.name}`}>
                    <span aria-hidden="true">⋯</span>
                  </summary>
                  <div className="menu">
                    <button type="button" disabled={removing === device.id} onClick={(event) => {
                      const menu = event.currentTarget.closest("details");
                      menu.open = false;
                      menu.querySelector("summary").focus();
                      onEdit(device);
                    }}>{text.devices.edit}</button>
                    <button type="button" onClick={(event) => {
                      const menu = event.currentTarget.closest("details");
                      menu.open = false;
                      menu.querySelector("summary").focus();
                      setHistoryDevice(device);
                    }}>{text.history.title}</button>
                    <button type="button" disabled={removing !== null} onClick={(event) => {
                      event.currentTarget.closest("details").open = false;
                      setDetails({ id: device.id, confirm: true });
                    }}>
                      {text.devices.remove}
                    </button>
                  </div>
                </details>
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
      {selected && <DeviceDetails device={selected} confirm={details.confirm}
        parent={devices.find(({ id }) => id === parents.get(selected.id))}
        onEdit={onEdit} onRemove={onRemove} onHistory={setHistoryDevice}
        onClose={() => {
          setDetails(null);
          if (window.location.search.includes("device=")) window.history.replaceState(null, "", "/devices");
        }} />}
      {historyDevice && <DeviceCheckHistory device={historyDevice} onClose={() => setHistoryDevice(null)} />}
    </section>
  );
}
