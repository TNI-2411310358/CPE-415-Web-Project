export default function DeviceList({ devices }) {
  return (
    <section>
      <h2>Device List</h2>
      <p>Overview of all registered network devices</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Device</th>
            <th scope="col">Type</th>
            <th scope="col">IP Address</th>
            <th scope="col">Status</th>
            <th scope="col">Location</th>
          </tr>
        </thead>
        <tbody>
          {devices.map((device) => (
            <tr key={device.id}>
              <th scope="row">{device.name}</th>
              <td>{device.type}</td>
              <td>{device.ipAddress}</td>
              <td>{device.status}</td>
              <td>{device.location}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
