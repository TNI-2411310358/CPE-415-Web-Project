import SummaryCard from '../components/SummaryCard.jsx';

export default function Dashboard() {
  return (
    <main className="dashboard-page">
      <header>
        <h1>Dashboard</h1>
        <p>Review network health and prioritize devices that need attention. Sample data.</p>
      </header>

      <section aria-label="Device counts">
        <SummaryCard title="Total Devices" value={248} description="Registered inventory" />
        <SummaryCard title="Online" value={235} status="online" description="Reachable" />
        <SummaryCard title="Warning" value={8} status="warning" description="Degraded" />
        <SummaryCard title="Offline" value={5} status="offline" description="Unreachable" />
      </section>

      <section aria-labelledby="needs-attention-title">
        <header>
          <h2 id="needs-attention-title">Needs attention</h2>
          <a href="/devices">Open device list</a>
        </header>

        <ul>
          <li>
            <strong>Switch-05</strong>{' '}
            <span>Floor 3</span>{' '}
            <span data-status="warning">Warning</span>
          </li>
          <li>
            <strong>AP-Guest</strong>{' '}
            <span>Lobby</span>{' '}
            <span data-status="offline">Offline</span>
          </li>
        </ul>
      </section>
    </main>
  );
}
