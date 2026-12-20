import { useState } from "react";
import LanguageSelect from "../components/LanguageSelect.jsx";
import NetworkMonitoring from "../components/NetworkMonitoring.jsx";
import { useLocale } from "../locales/LocaleProvider.jsx";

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
    <main>
      <h1>{text.title}</h1>

      <fieldset>
        <legend>{text.dateAndTime}</legend>

        <label htmlFor="settings-time-zone">{text.timeZone}</label>
        <select id="settings-time-zone" name="timeZone" value={timeZone} onChange={handlePreferenceChange}>
          {Object.entries(timeZones).map(([value, label]) => (
            <option key={value} value={value}>{text[label]}</option>
          ))}
        </select>

        <label htmlFor="settings-time-format">{text.timeFormat}</label>
        <select id="settings-time-format" name="timeFormat" value={timeFormat} onChange={handlePreferenceChange}>
          <option value="12">{text.hour12}</option>
          <option value="24">{text.hour24}</option>
        </select>

        <p role="status">{text.preview} {preview}</p>
      </fieldset>

      <fieldset>
        <legend>{text.localization}</legend>
        <LanguageSelect id="settings-language" />
      </fieldset>
      <NetworkMonitoring clockPreferences={preferences} />
    </main>
  );
}
