import { useLocale } from "../locales/LocaleProvider.jsx";
import SummaryCard from '../components/SummaryCard.jsx';

export default function Dashboard() {
  const { text } = useLocale();
  return (
    <main className="dashboard-page">
      <header>
        <h1>{text.nav.dashboard}</h1>
        <p>{text.dashboard.description}</p>
      </header>

      <section aria-label={text.devices.counts}>
        <SummaryCard title={text.devices.total} value={248} description={text.dashboard.inventory} />
        <SummaryCard title={text.devices.online} value={235} status="online" description={text.dashboard.reachable} />
        <SummaryCard title={text.devices.warning} value={8} status="warning" description={text.dashboard.degraded} />
        <SummaryCard title={text.devices.offline} value={5} status="offline" description={text.dashboard.unreachable} />
      </section>

      <section aria-labelledby="needs-attention-title">
        <header>
          <h2 id="needs-attention-title">{text.dashboard.attention}</h2>
          <a href="/devices">{text.dashboard.openList}</a>
        </header>

        <ul>
          <li>
            <strong>Switch-05</strong>{' '}
            <span>Floor 3</span>{' '}
            <span data-status="warning">{text.devices.warning}</span>
          </li>
          <li>
            <strong>AP-Guest</strong>{' '}
            <span>Lobby</span>{' '}
            <span data-status="offline">{text.devices.offline}</span>
          </li>
        </ul>
      </section>
    </main>
  );
}
