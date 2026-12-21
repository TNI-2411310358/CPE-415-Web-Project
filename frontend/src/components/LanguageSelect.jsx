import { languageOptions, useLocale } from "../locales/LocaleProvider.jsx";

export default function LanguageSelect({ id, compact }) {
  const { language, setLanguage, text } = useLocale();

  return (
    <>
      <label className={compact ? "sr-only" : undefined} htmlFor={id}>{text.settings.language}</label>{" "}
      <select id={id} value={language} onChange={(event) => setLanguage(event.currentTarget.value)}>
        {Object.entries(languageOptions).map(([code, label]) => (
          <option key={code} value={code} lang={code}>{compact ? code.toUpperCase() : label}</option>
        ))}
      </select>
    </>
  );
}
