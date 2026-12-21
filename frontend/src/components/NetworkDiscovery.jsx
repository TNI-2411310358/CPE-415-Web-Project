import { networkRequest } from "../services/network.js";
import { createDateTimeFormatter } from "../services/dateTime.js";
import { useState } from "react";
import { useLocale } from "../locales/LocaleProvider.jsx";

function compareScanResults(first, second) {
  // All results in a scan share the same /24 prefix.
  const hostNumber = ({ ip }) => Number(ip.slice(ip.lastIndexOf(".") + 1));
  return hostNumber(first) - hostNumber(second);
}

export default function NetworkDiscovery({ devices, onScanComplete, onAddDiscovered }) {
  const { language, text } = useLocale();
  const clock = createDateTimeFormatter(language);
  const labels = text.discovery;
  const savedByIp = devices && new Map(devices.map((device) => [device.ipAddress, device]));
  const [interfaces, setInterfaces] = useState(null);
  const [address, setAddress] = useState("");
  const [scan, setScan] = useState(null);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");

  async function loadInterfaces() {
    setPending("loading");
    setError("");
    try {
      const data = await networkRequest("host");
      setInterfaces(data.interfaces);
      setAddress("");
    } catch (error) {
      setError(error.message);
    } finally {
      setPending("");
    }
  }

  async function startScan(event) {
    event.preventDefault();
    setPending("scanning");
    setError("");
    setScan(null);
    try {
      const result = await networkRequest("scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      setScan({ ...result, results: [...result.results].sort(compareScanResults) });
      onScanComplete(result.results);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending("");
    }
  }

  return (
    <section aria-labelledby="network-discovery-title">
      <h2 id="network-discovery-title">{labels.title}</h2>
      <button type="button" onClick={loadInterfaces} disabled={Boolean(pending)}>
        {labels.load}
      </button>
      {pending && <p role="status">{labels[pending]}</p>}
      {error && <p role="alert">{Object.hasOwn(labels, error) ? labels[error] : labels.requestFailed}</p>}
      {interfaces && (
        <form onSubmit={startScan}>
          <label htmlFor="discovery-interface">{labels.interface}</label>{" "}
          <select
            id="discovery-interface"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            disabled={Boolean(pending)}
            required
          >
            <option value="">{labels.choose}</option>
            {interfaces.map((entry) => (
              <option key={`${entry.name}:${entry.address}`} value={entry.address} disabled={!entry.canScan}>
                {entry.name} · {entry.cidr ?? entry.address}
              </option>
            ))}
          </select>{" "}
          <button type="submit" disabled={!address || Boolean(pending)}>{labels.scan}</button>
          {!interfaces.some((entry) => entry.canScan) && <p>{labels.noNetworks}</p>}
        </form>
      )}
      {scan?.results.length === 0 && <p role="status">{labels.noReplies}</p>}
      {scan?.results.length > 0 && (
        <table>
          <caption>{scan.subnet}</caption>
          <thead>
            <tr>
              <th scope="col">{text.devices.ip}</th>
              <th scope="col">{text.devices.device}</th>
              <th scope="col">{text.devices.type}</th>
              <th scope="col">{text.devices.status}</th>
              <th scope="col">{labels.responseTime}</th>
              <th scope="col">{labels.checked}</th>
              <th scope="col" aria-label={text.devices.actions} />
            </tr>
          </thead>
          <tbody>
            {scan.results.map((host) => {
              const device = savedByIp ? savedByIp.get(host.ip) : host.device;
              return (
                <tr key={host.ip}>
                  <th scope="row">{host.ip}</th>
                  <td>{device?.name ?? "—"}</td>
                  <td>{device
                    ? (device.type === "Other" ? text.devices.other : device.type)
                    : (host.result === "reply" ? labels.endDevice : "—")}</td>
                  <td>{labels[host.result]}</td>
                  <td>{host.responseMs === null ? "—" : `${host.responseMs} ms`}</td>
                  <td>{clock.format(new Date(host.checkedAt))}</td>
                  <td>{onAddDiscovered && !device && host.result === "reply" && (
                    <button type="button" onClick={() => onAddDiscovered(host.ip)}>
                      {labels.addDiscovered}
                    </button>
                  )}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
