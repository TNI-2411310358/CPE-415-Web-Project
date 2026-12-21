import { ScanActivity, Skeleton } from "./Loading.jsx";
import { useEffect, useRef, useState } from "react";
import { networkRequest } from "../services/network.js";
import { createDateTimeFormatter } from "../services/dateTime.js";
import { useLocale } from "../locales/LocaleProvider.jsx";

function subnetOf(address) {
  return address.replace(/\.\d+$/, ".0/24");
}

function Review({ scan, devices, onAddDiscovered }) {
  const { language, text } = useLocale();
  const clock = createDateTimeFormatter(language);
  const labels = text.discovery;
  const saved = new Map(devices.map((device) => [device.ipAddress, device]));
  return (
    <>
      <p>{scan.subnet} · {labels.reviewHint}</p>
      {!scan.results.length && <p role="status">{labels.noReplies}</p>}
      {scan.results.map((host) => {
        const device = saved.get(host.ip);
        return (
          <div className="host" key={host.ip}>
            <div>
              <strong>{host.ip} · {device?.name ?? labels.endDevice}</strong>
              <p>{device && `${device.type} · `}{labels[host.result]}
                {host.responseMs != null && ` · ${host.responseMs} ms`}
              </p>
              <small>{clock.format(new Date(host.checkedAt))}</small>
            </div>
            {!device && host.result === "reply" && (
              <button type="button" onClick={() => onAddDiscovered(host.ip)}>{labels.addDiscovered}</button>
            )}
          </div>
        );
      })}
    </>
  );
}

export default function NetworkDiscovery({ devices, onScanComplete, onAddDiscovered }) {
  const { text } = useLocale();
  const labels = text.discovery;
  const dialog = useRef(null);
  const [interfaces, setInterfaces] = useState([]);
  const [address, setAddress] = useState("");
  const [scan, setScan] = useState(null);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");

  async function openDialog() {
    dialog.current.showModal();
    setScan(null);
    setAddress("");
    setInterfaces([]);
    setPending("loading");
    setError("");
    try {
      const data = await networkRequest("host");
      setInterfaces(data.interfaces.filter((entry) => entry.canScan));
    } catch (error) {
      setError(error.message);
    } finally {
      setPending("");
    }
  }

  useEffect(() => {
    if (devices && window.location.hash === "#scan") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      openDialog();
    }
  }, [devices]);

  async function startScan(event) {
    event.preventDefault();
    if (pending || !address) return;
    setPending("scanning");
    setError("");
    try {
      const result = await networkRequest("scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const results = [...result.results].sort((a, b) => a.ip.localeCompare(b.ip, "en", { numeric: true }));
      setScan({ ...result, results });
      onScanComplete(results);
    } catch (error) {
      setError(error.message);
    } finally {
      setPending("");
    }
  }

  return (
    <>
      <button className="secondary" type="button" disabled={!devices || !!pending} onClick={openDialog}>
        {labels.scan}
      </button>
      <dialog className="scan" ref={dialog} aria-labelledby="scan-title"
        onCancel={(event) => { if (pending === "scanning") event.preventDefault(); }}>
        <h2 id="scan-title">{scan ? labels.review : labels.scan}</h2>
        {pending === "scanning" ? (
          <ScanActivity label={labels.scanning} subnet={subnetOf(address)} />
        ) : scan ? (
          <>
            <Review scan={scan} devices={devices} onAddDiscovered={onAddDiscovered} />
            <footer><button onClick={() => dialog.current.close()}>{text.history.close}</button></footer>
          </>
        ) : (
          <form onSubmit={startScan}>
            <p>{labels.instructions}</p>
            <label htmlFor="discovery-interface">{labels.managed}</label>
            {pending === "loading" && <Skeleton label={labels.loading} rows={1} />}
            <select hidden={pending === "loading"} id="discovery-interface" value={address} required disabled={!!pending || !interfaces.length}
              onChange={(event) => setAddress(event.target.value)}>
              <option value="">{labels.chooseSubnet}</option>
              {interfaces.map((entry) => (
                <option key={entry.name + entry.address} value={entry.address}>
                  {entry.name} · {subnetOf(entry.address)}
                </option>
              ))}
            </select>
            <small>{labels.authorized}</small>
            {error && <p role="alert">{Object.hasOwn(labels, error) ? labels[error] : labels.requestFailed}</p>}
            {!pending && !error && !interfaces.length && <p>{labels.chooseMonitoring} <a href="/settings">{text.nav.settings}</a></p>}
            <footer>
              <button type="button" className="secondary"
                onClick={() => dialog.current.close()}>{text.devices.cancel}</button>
              <button type="submit" disabled={!address || !!pending}>{labels.start}</button>
            </footer>
          </form>
        )}
      </dialog>
    </>
  );
}
