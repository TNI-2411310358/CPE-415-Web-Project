import { useEffect, useRef, useState } from "react";
import { useLocale } from "../locales/LocaleProvider.jsx";

export default function DeviceDetails({ device, parent, confirm, onClose, onEdit, onRemove, onHistory }) {
  const { text } = useLocale();
  const dialog = useRef(null);
  const [deleting, setDeleting] = useState(confirm);
  useEffect(() => { dialog.current.showModal(); }, []);
  const status = device.status.toLowerCase();

  function finish(action) {
    dialog.current.close();
    action?.(device);
  }

  return (
    <dialog ref={dialog} className="device-editor" onClose={onClose} aria-labelledby="detail-title">
      {deleting ? <>
        <h2 id="detail-title">{text.devices.confirmRemove}</h2>
        <p>{text.topology.deleteHint}</p>
        <div className="delete-row"><strong>{device.name}</strong><span>{device.ipAddress}</span></div>
        <footer>
          <button className="secondary" autoFocus onClick={() => finish()}>{text.devices.cancel}</button>
          <button className="danger" onClick={() => finish(onRemove)}>{text.devices.remove}</button>
        </footer>
      </> : <>
        <h2 id="detail-title">{device.name}</h2>
        <p>{device.type === "Other" ? text.devices.other : device.type}</p>
        <dl className="device-fields">
          <div><dt>{text.devices.ip}</dt><dd>{device.ipAddress}</dd></div>
          <div><dt>{text.devices.location}</dt><dd>{device.location || "—"}</dd></div>
          <div><dt>{text.devices.status}</dt><dd className="badge" data-status={status}>{text.devices[status]}</dd></div>
          <div><dt>{text.topology.connected}</dt><dd>{parent?.name ?? text.topology.none}</dd></div>
        </dl>
        <button className="link" onClick={() => finish(onHistory)}>{text.history.title}</button>
        <footer>
          <button className="secondary" onClick={() => finish()}>{text.history.close}</button>
          <button className="danger" onClick={() => setDeleting(true)}>{text.devices.remove}</button>
          <button className="primary" onClick={() => finish(onEdit)}>{text.devices.editDevice}</button>
        </footer>
      </>}
    </dialog>
  );
}
