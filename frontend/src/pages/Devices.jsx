import SummaryCard from '../components/SummaryCard.jsx';
import DeviceList from '../components/DeviceList.jsx';

const devices = [
  { id: 1, name: 'Router-Main', type: 'Router', ipAddress: '192.168.1.1', status: 'Online', location: 'Network Core' },
  { id: 2, name: 'Switch-05', type: 'Switch', ipAddress: '192.168.1.50', status: 'Warning', location: 'Floor 3' },
  { id: 3, name: 'AP-Guest', type: 'Access Point', ipAddress: '192.168.2.100', status: 'Offline', location: 'Lobby' },
];

const summaryCards = [
  { title: 'Total Devices', value: 248 },
  { title: 'Online', value: 235, status: 'online' },
  { title: 'Warning', value: 8, status: 'warning' },
  { title: 'Offline', value: 5, status: 'offline' },
];

export default function Devices() {
  return (
    <main className="devices-page">
      <h1>Devices</h1>
      <h2>Manage and monitor all Network Devices</h2>
      <section className="device-summary" aria-label="Device counts">
        {summaryCards.map(({ title, value, status }) => (
          <SummaryCard key={title} title={title} value={value} status={status} />
        ))}
      </section>
      <DeviceList devices={devices}></DeviceList>
    </main>
  );
}
