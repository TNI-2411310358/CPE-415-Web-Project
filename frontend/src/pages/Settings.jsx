import { useState } from "react";
import en from "../locales/en.json";
import th from "../locales/th.json";

const translations = { en, th };
const timeZones = { "": "browserTimeZone", "Asia/Bangkok": "bangkok", UTC: "utc" };
const storageKeys = {
  language: "nimsLanguage",
  timeZone: "nimsTimeZone",
  timeFormat: "nimsTimeFormat",
};

export default function Settings() {
  const [preferences, setPreferences] = useState(() => {
    const language = localStorage.getItem(storageKeys.language);
    const timeZone = localStorage.getItem(storageKeys.timeZone);
    const timeFormat = localStorage.getItem(storageKeys.timeFormat);

    return {
      language: Object.hasOwn(translations, language) ? language : "en",
      timeZone: Object.hasOwn(timeZones, timeZone) ? timeZone : "",
      timeFormat: timeFormat === "12" ? "12" : "24",
    };
  });
  const { language, timeZone, timeFormat } = preferences;
  const text = translations[language].settings;
  const preview = new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timeZone || undefined,
    hourCycle: timeFormat === "12" ? "h12" : "h23",
  }).format(new Date());

  function handlePreferenceChange(event) {
    const { name, value } = event.currentTarget;
    setPreferences((current) => ({ ...current, [name]: value }));
    localStorage.setItem(storageKeys[name], value);
  }

  return (
    <main lang={language}>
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
        <label htmlFor="settings-language">{text.language}</label>
        <select id="settings-language" name="language" value={language} onChange={handlePreferenceChange}>
          <option value="en" lang="en">English</option>
          <option value="th" lang="th">ไทย</option>
        </select>
      </fieldset>
    </main>
  );
}
