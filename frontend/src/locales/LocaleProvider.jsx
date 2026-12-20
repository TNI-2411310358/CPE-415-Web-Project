import { createContext, useContext, useEffect, useState } from "react";
import en from "./en.json";
import th from "./th.json";
import ja from "./ja.json";

const locales = { en, th, ja };
const LocaleContext = createContext(null);

export const languageOptions = { en: "English", th: "ไทย", ja: "日本語" };

export function LocaleProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem("nimsLanguage");
    return Object.hasOwn(locales, saved) ? saved : "en";
  });

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem("nimsLanguage", language);
  }, [language]);

  return (
    <LocaleContext.Provider value={{ language, setLanguage, text: locales[language] }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
