import { useState } from "react";
import LanguageSelect from "../components/LanguageSelect.jsx";
import NetworkMonitoring from "../components/NetworkMonitoring.jsx";
import { languageOptions, useLocale } from "../locales/LocaleProvider.jsx";

import { clockStorageKeys, createDateTimeFormatter, readClockPreferences, timeZones } from "../services/dateTime.js";

export default function Settings() {
  const [preferences, setPreferences] = useState(readClockPreferences);
  const { timeZone, timeFormat } = preferences;
  const { language, text: { settings: text } } = useLocale();
  const preview = createDateTimeFormatter(language, preferences).format(new Date());

  function handlePreferenceChange(event) {
    const { name, value } = event.currentTarget;
    setPreferences((current) => ({ ...current, [name]: value }));
    localStorage.setItem(clockStorageKeys[name], value);
  }

  return (
    <main className="workspace settings-page">
      <header>
        <h1>{text.title}</h1>
        <h2>{text.preferences}</h2>
        <p>{text.description}</p>
      </header>
      <div className="preferences">
      <section className="panel">
        <h2>{text.dateAndTime}</h2>

        <label htmlFor="settings-time-zone">{text.timeZone}</label>
        <select id="settings-time-zone" name="timeZone" value={timeZone} onChange={handlePreferenceChange}>
          {Object.entries(timeZones).map(([value, label]) => (
            <option key={value} value={value}>{text[label]}</option>
          ))}
        </select>

        <small>{text.options} {Object.entries(timeZones).filter(([key]) => key !== timeZone).map(([, key]) => text[key]).join(", ")}</small>
        <label htmlFor="settings-time-format">{text.timeFormat}</label>
        <select id="settings-time-format" name="timeFormat" value={timeFormat} onChange={handlePreferenceChange}>
          <option value="12">{text.hour12}</option>
          <option value="24">{text.hour24}</option>
        </select>

        <small>{text.options} {timeFormat === "12" ? text.hour24 : text.hour12}</small>
        <p className="preview" role="status">{text.preview} · {preview}</p>
      </section>
      <section className="panel">
        <h2>{text.localization}</h2>
        <LanguageSelect id="settings-language" />
        <small>{text.options} {Object.entries(languageOptions).filter(([code]) => code !== language).map(([, name]) => name).join(", ")}</small>
      </section>
      </div>
      <NetworkMonitoring clockPreferences={preferences} />
    </main>
  );
}
