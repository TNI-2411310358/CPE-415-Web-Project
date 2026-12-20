import { useLocale } from "../locales/LocaleProvider.jsx";

const statusLabels = { Online: "online", Warning: "warning", Offline: "offline", Unknown: "unknown" };

export default function DeviceList({ devices }) {
  const { language, text } = useLocale();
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
            <th scope="col">{text.devices.lastReply}</th>
          </tr>
        </thead>
        <tbody>
          {devices.length === 0 && (
            <tr><td colSpan={6}>{text.devices.empty}</td></tr>
          )}
          {devices.map((device) => (
            <tr key={device.id}>
              <th scope="row">{device.name}</th>
              <td>{device.type === "Other" ? text.devices.other : device.type}</td>
              <td>{device.ipAddress}</td>
              <td>{Object.hasOwn(statusLabels, device.status) ? text.devices[statusLabels[device.status]] : device.status}</td>
              <td>{device.location}</td>
              <td>{device.lastSeenAt ? new Date(device.lastSeenAt).toLocaleString(language) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
