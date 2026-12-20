import { useLocale } from "../locales/LocaleProvider.jsx";
import LanguageSelect from "./LanguageSelect.jsx";

export default function NavBar() {
  const { text } = useLocale();
  return (
    <nav aria-label={text.nav.label} style={{ position: "sticky", top: 0 }}>
      <a
        href={window.location.href}
        onClick={(event) => {
          event.preventDefault();
          window.location.reload();
        }}
      >
        NIMS
      </a>{" "}
      <a href="/dashboard">{text.nav.dashboard}</a>{" "}
      <a href="/devices">{text.nav.devices}</a>{" "}
      <a href="/topology">{text.nav.topology}</a>{" "}
      <a href="/settings">{text.nav.settings}</a>{" "}
      <a className="nav-account-card" href="/account">{text.nav.account}</a>{" "}
      <LanguageSelect id="nav-language" />
    </nav>
  );
}
