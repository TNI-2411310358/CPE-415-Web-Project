import { useLocale } from "../locales/LocaleProvider.jsx";
export default function Topology() {
  const { text } = useLocale();
  return (
    <main>
      <h1>{text.nav.topology}</h1>
    </main>
  );
}
