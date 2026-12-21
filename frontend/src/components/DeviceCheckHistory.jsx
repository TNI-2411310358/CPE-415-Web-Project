import { Skeleton } from "./Loading.jsx";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "../locales/LocaleProvider.jsx";
import { createDateTimeFormatter } from "../services/dateTime.js";
import { deviceRequest } from "../services/deviceInventory.js";

export default function DeviceCheckHistory({ device, onClose }) {
  const { language, text } = useLocale();
  const labels = text.history;
  const clock = createDateTimeFormatter(language);
  const dialog = useRef(null);
  const [history, setHistory] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    dialog.current.showModal();
    deviceRequest({ signal: controller.signal }, `${device.id}/history`)
      .then(setHistory)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [device.id]);

  const outage = history?.outage;
  const durationSeconds = outage && Math.max(0, Math.floor(
    (new Date(outage.recoveredAt ?? Date.now()) - new Date(outage.unreachableAt)) / 1000,
  ));
  const durationUnit = durationSeconds < 60 ? "second" : "minute";
  const duration = outage && new Intl.NumberFormat(language, {
    style: "unit", unit: durationUnit, maximumFractionDigits: 1,
  }).format(durationUnit === "second" ? durationSeconds : durationSeconds / 60);

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="device-history-title">
      <h2 id="device-history-title">{labels.title} · {device.name}</h2>
      <p>{device.ipAddress}</p>
      {failed && <p role="alert">{labels.failed}</p>}
      {!history && !failed && <Skeleton label={labels.loading} rows={4} />}
      {outage && (
        <section aria-label={labels.outage}>
          <h3>{labels.outage}</h3>
          <dl>
            <dt>{labels.firstMiss}</dt>
            <dd>{clock.format(new Date(outage.firstMissAt))}</dd>
            <dt>{labels.unreachableSince}</dt>
            <dd>{clock.format(new Date(outage.unreachableAt))}</dd>
            <dt>{labels.recovered}</dt>
            <dd>{outage.recoveredAt ? clock.format(new Date(outage.recoveredAt)) : labels.ongoing}</dd>
            <dt>{labels.duration}</dt>
            <dd>{duration}</dd>
          </dl>
        </section>
      )}
      {history?.checks.length === 0 && <p>{labels.empty}</p>}
      {history?.checks.length > 0 && (
        <table>
          <caption>{labels.recent}</caption>
          <thead>
            <tr>
              <th scope="col">{text.devices.lastChecked}</th>
              <th scope="col">{labels.result}</th>
              <th scope="col">{text.devices.status}</th>
              <th scope="col">{text.discovery.responseTime}</th>
            </tr>
          </thead>
          <tbody>
            {history.checks.map((check) => (
              <tr key={check.checkedAt}>
                <td>{clock.format(new Date(check.checkedAt))}</td>
                <td>{text.discovery[check.result]}</td>
                <td>{text.devices[check.status.toLowerCase()]}</td>
                <td>{check.responseMs === null ? "—" : `${Number(check.responseMs)} ms`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button type="button" onClick={() => dialog.current.close()}>{labels.close}</button>
    </dialog>
  );
}
