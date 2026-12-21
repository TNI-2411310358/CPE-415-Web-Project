import { Skeleton } from "./Loading.jsx";
import { useEffect, useState } from "react";
import { useLocale } from "../locales/LocaleProvider.jsx";
import { createDateTimeFormatter } from "../services/dateTime.js";
import { networkRequest } from "../services/network.js";

const interfaceKey = ({ name, address }) => JSON.stringify([name, address]);

export default function NetworkMonitoring({ clockPreferences }) {
  const { language, text } = useLocale();
  const labels = text.monitoring;
  const clock = createDateTimeFormatter(language, clockPreferences);
  const [settings, setSettings] = useState(null);
  const [selection, setSelection] = useState("");
  const [test, setTest] = useState(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    networkRequest("monitoring", { signal: controller.signal })
      .then((data) => {
        setSettings(data);
        if (data.address) setSelection(interfaceKey(data));
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.cause === 401 || error.cause === 403) setHidden(true);
        else setMessage("requestFailed");
      });
    return () => controller.abort();
  }, []);

  async function submit(event, method, path, payload) {
    event.preventDefault();
    setPending(true);
    setTest(null);
    setMessage("");
    try {
      const result = await networkRequest(path, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (method === "PUT") {
        setSettings((current) => ({ ...current, ...result }));
        setMessage("saved");
      } else {
        setTest(result);
      }
    } catch (error) {
      setMessage(error.message === "invalidNetwork" ? "invalidNetwork" : "requestFailed");
    } finally {
      setPending(false);
    }
  }

  if (hidden) return null;

  const options = settings?.interfaces.filter(({ canScan }) => canScan) ?? [];
  const selected = options.find((entry) => interfaceKey(entry) === selection);
  const savedNetwork = options.find((entry) => interfaceKey(entry) === interfaceKey(settings ?? {}));

  return (
    <section className="panel monitoring">
      <h2>{labels.title}</h2>
      {!settings && !message && <Skeleton label={text.discovery.loading} rows={3} />}
      {settings && (
        <>
          <p>{labels.interval} {settings.intervalMinutes} {labels.minutes}</p>
          <p>{labels.lastAutomatic} {settings.lastAutomaticCheckAt ? clock.format(new Date(settings.lastAutomaticCheckAt)) : "—"}</p>
          {settings.address && !savedNetwork && <p>{labels.unavailable}</p>}
          {!options.length && <p>{text.discovery.noNetworks}</p>}
          <form onSubmit={(event) => submit(event, "PUT", "monitoring", selected)}>
            <label htmlFor="monitoring-interface">{text.discovery.interface}</label>{" "}
            <select id="monitoring-interface" value={selected ? selection : ""} onChange={(event) => setSelection(event.target.value)} disabled={pending} required>
              <option value="">{text.discovery.choose}</option>
              {options.map((entry) => (
                <option key={interfaceKey(entry)} value={interfaceKey(entry)}>{entry.name} · {entry.cidr}</option>
              ))}
            </select>{" "}
            <button type="submit" disabled={!selected || pending}>{labels.save}</button>
          </form>
          <form onSubmit={(event) => {
            const ip = new FormData(event.currentTarget).get("ip").trim();
            submit(event, "POST", "monitoring/test", { ip });
          }}>
            <label htmlFor="monitoring-test-ip">{labels.knownIp}</label>{" "}
            <input id="monitoring-test-ip" name="ip" maxLength={15} required />
            <button type="submit" disabled={pending || (Boolean(settings.address) && !savedNetwork)}>{labels.test}</button>
          </form>
        </>
      )}
      {message && <p role={message === "saved" ? "status" : "alert"}>{labels[message]}</p>}
      {test && <p role="status">{test.ip} · {text.discovery[test.result]}{test.responseMs === null ? "" : ` · ${test.responseMs} ms`}</p>}
    </section>
  );
}
