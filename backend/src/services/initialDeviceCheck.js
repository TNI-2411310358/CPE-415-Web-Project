import { checkAddresses } from "../../check-devices.mjs";
import { listDeviceOwners, listDevices, recordDeviceChecks } from "../repositories/deviceRepository.js";
import { CHECK_INTERVAL_MINUTES, canCheckAddress, monitoringNetworks } from "./monitoringNetwork.js";
import { recordAutomaticCheck } from "../repositories/monitoringRepository.js";

const pending = new Map();

async function checkInventory(ownerId) {
  const networks = await monitoringNetworks();
  const devices = await listDevices(ownerId);
  const targets = devices.map(({ ipAddress }) => ipAddress)
    .filter((ip) => canCheckAddress(ip, networks));

  if (!targets.length) return devices;
  await recordDeviceChecks(ownerId, await checkAddresses(targets));
  return listDevices(ownerId);
}

export function runInitialDeviceCheck(ownerId) {
  if (!pending.has(ownerId)) {
    pending.set(ownerId, checkInventory(ownerId).finally(() => pending.delete(ownerId)));
  }
  return pending.get(ownerId);
}

export function scheduleDeviceChecks() {
  const intervalMs = CHECK_INTERVAL_MINUTES * 60 * 1000;
  let running = false;

  const timer = setInterval(async () => {
    if (running) return;
    running = true;

    try {
      const owners = await listDeviceOwners();
      for (const ownerId of owners) {
        try {
          await runInitialDeviceCheck(ownerId);
        } catch (error) {
          console.error("Scheduled device check failed for an inventory:", error.message);
        }
      }
      await recordAutomaticCheck();
    } catch (error) {
      console.error("Could not load inventories for the scheduled device check:", error.message);
    } finally {
      running = false;
    }
  }, intervalMs);

  return timer.unref();
}
