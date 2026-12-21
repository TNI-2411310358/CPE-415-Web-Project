import { useLocale } from "../locales/LocaleProvider.jsx";
import LanguageSelect from "./LanguageSelect.jsx";

export default function NavBar() {
  const { text } = useLocale();
  return (
    <nav className="site-nav" aria-label={text.nav.label}>
      <div className="container">
        <a className="brand" href="/dashboard">NIMS</a>
        <LanguageSelect id="nav-language" compact />
        <div className="nav-links">
          {["dashboard", "devices", "topology", "settings", "account"].map((page) => (
            <a key={page} href={`/${page}`} aria-current={window.location.pathname === `/${page}` ? "page" : undefined}>
              {text.nav[page]}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
