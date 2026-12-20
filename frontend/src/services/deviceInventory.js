import { useEffect, useState } from "react";

export async function deviceRequest(options = {}, resource) {
  const token = sessionStorage.getItem("nimsSessionToken");
  const response = await fetch(resource === undefined ? "/api/devices" : `/api/devices/${resource}`, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token ?? ""}` },
  });
  if (response.status === 401) {
    sessionStorage.removeItem("nimsSessionToken");
    window.location.replace("/");
    throw new Error("signIn");
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.code ?? "requestFailed");
  return data;
}

export function mergeDeviceHealth(current, checked) {
  const byId = new Map(checked.map((device) => [device.id, device]));
  return current?.map((device) => {
    const updated = byId.get(device.id);
    if (updated?.ipAddress !== device.ipAddress || !updated.lastCheckedAt ||
        (device.lastCheckedAt && updated.lastCheckedAt <= device.lastCheckedAt)) return device;
    const { status, lastSeenAt, lastCheckedAt, lastCheckResult } = updated;
    return { ...device, status, lastSeenAt, lastCheckedAt, lastCheckResult };
  }) ?? null;
}

export function useDeviceInventory() {
  const [devices, setDevices] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [initialChecking, setInitialChecking] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadInventory() {
      try {
        setDevices(await deviceRequest({ signal: controller.signal }));
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
        return;
      }

      if (controller.signal.aborted || sessionStorage.getItem("nimsInitialCheck") !== "pending") return;
      sessionStorage.removeItem("nimsInitialCheck");
      setInitialChecking(true);

      try {
        const checked = await deviceRequest({ method: "POST", signal: controller.signal }, "initial-check");
        setDevices((current) => mergeDeviceHealth(current, checked));
      } catch (error) {
        if (!controller.signal.aborted) console.error("Initial device check failed:", error);
      } finally {
        if (!controller.signal.aborted) setInitialChecking(false);
      }
    }

    loadInventory();
    return () => controller.abort();
  }, []);

  return { devices, setDevices, loadError, initialChecking };
}
