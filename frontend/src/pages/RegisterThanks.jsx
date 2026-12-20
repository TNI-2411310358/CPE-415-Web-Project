import { useLocale } from "../locales/LocaleProvider.jsx";
import { useEffect } from "react";

export default function RegisterThanks() {
  const { text } = useLocale();
  useEffect(() => {
    const timer = setTimeout(() => window.location.replace("/"), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main>
        <h1>{text.auth.thanks}</h1>
        <p>{text.auth.returning}</p>
        <a href="/">{text.auth.returnNow}</a>
    </main>
  )
}
