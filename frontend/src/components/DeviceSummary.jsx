import { useLocale } from "../locales/LocaleProvider.jsx";
import SummaryCard from "./SummaryCard.jsx";

const cards = [
  { title: "total" },
  { title: "unknown", status: "Unknown" },
  { title: "online", status: "Online" },
  { title: "warning", status: "Warning" },
  { title: "unreachable", status: "Unreachable" },
];

export default function DeviceSummary({ devices }) {
  const { text } = useLocale();

  return (
    <section className="device-summary" aria-label={text.devices.counts}>
      <p>{text.devices.checkInterval}</p>
      {cards.map(({ title, status }) => (
        <SummaryCard
          key={title}
          title={text.devices[title]}
          value={devices ? (status ? devices.filter((device) => (device.status === status || (status === "Unreachable" && device.status === "Offline"))).length : devices.length) : "—"}
          status={status?.toLowerCase()}
        />
      ))}
    </section>
  );
}
