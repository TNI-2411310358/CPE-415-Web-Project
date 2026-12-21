import { useLocale } from "../locales/LocaleProvider.jsx";
import { useEffect } from "react";

export default function RegisterThanks() {
  const { text } = useLocale();
  useEffect(() => {
    const timer = setTimeout(() => window.location.replace("/"), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="auth confirmation">
      <aside>
        <div>
          <strong>NIMS</strong>
          <p>Network Infrastructure<br />Management System</p>
        </div>
      </aside>
      <div className="form-area">
        <section>
        <h1>{text.auth.thanks}</h1>
        <p>{text.auth.returning}</p>
        <a className="button primary" href="/">{text.auth.returnNow}</a>
        </section>
      </div>
    </main>
  )
}
