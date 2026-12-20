import { createDateTimeFormatter } from "../services/dateTime.js";
import { useState } from "react";
import { useLocale } from "../locales/LocaleProvider.jsx";

async function networkRequest(path, options = {}) {
  const token = sessionStorage.getItem("nimsSessionToken");
  const response = await fetch(`/api/network/${path}`, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token ?? ""}` },
  });

  if (response.status === 401) throw new Error("signIn");
  if (response.status === 403) throw new Error("adminRequired");

  const data = await response.json();
  if (!response.ok) throw new Error(data.code ?? "requestFailed");
  return data;
}

export default function NetworkDiscovery({ onScanComplete }) {
  const { language, text } = useLocale();
  const clock = createDateTimeFormatter(language);
  const labels = text.discovery;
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
      setScan(result);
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
      {scan && (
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
            </tr>
          </thead>
          <tbody>
            {scan.results.map((host) => (
              <tr key={host.ip}>
                <th scope="row">{host.ip}</th>
                <td>{host.device?.name ?? "—"}</td>
                <td>{host.device
                  ? (host.device.type === "Other" ? text.devices.other : host.device.type)
                  : (host.result === "reply" ? labels.endDevice : "—")}</td>
                <td>{labels[host.result]}</td>
                <td>{host.responseMs === null ? "—" : `${host.responseMs} ms`}</td>
                <td>{clock.format(new Date(host.checkedAt))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
