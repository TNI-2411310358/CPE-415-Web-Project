import { useState } from "react";
import DeviceCheckHistory from "./DeviceCheckHistory.jsx";
import { createDateTimeFormatter } from "../services/dateTime.js";
import { useLocale } from "../locales/LocaleProvider.jsx";

const statusLabels = { Online: "online", Warning: "warning", Offline: "offline", Unknown: "unknown", Unreachable: "unreachable" };

export default function DeviceList({ devices, onEdit, onRemove, removing }) {
  const { language, text } = useLocale();
  const clock = createDateTimeFormatter(language);
  const [historyDevice, setHistoryDevice] = useState(null);
  return (
    <section>
      <h2>{text.devices.list}</h2>
      <p>{text.devices.overview}</p>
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
              <th scope="row">{device.name}</th>
              <td>{device.type === "Other" ? text.devices.other : device.type}</td>
              <td>{device.ipAddress}</td>
              <td>{Object.hasOwn(statusLabels, device.status) ? text.devices[statusLabels[device.status]] : device.status}</td>
              <td>{device.location}</td>
              <td>
                {device.lastCheckedAt ? clock.format(new Date(device.lastCheckedAt)) : "—"}
                {device.lastCheckResult === "check_error" && <> · {text.discovery.check_error}</>}
              </td>
              <td>{device.lastSeenAt ? clock.format(new Date(device.lastSeenAt)) : "—"}</td>
              {onEdit && <td>
                <details>
                  <summary aria-label={`${text.devices.actions} · ${device.name}`} style={{ listStyle: "none", cursor: "pointer" }}>
                    <span aria-hidden="true">⋯</span>
                  </summary>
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
                  <button type="button" disabled={removing !== null} onClick={() => onRemove(device)}>
                    {text.devices.remove}
                  </button>
                </details>
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
      {historyDevice && <DeviceCheckHistory device={historyDevice} onClose={() => setHistoryDevice(null)} />}
    </section>
  );
}
