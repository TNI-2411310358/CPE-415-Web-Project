import { checkAddresses, isPrivateIPv4 } from "../../check-devices.mjs";
import { listDevices, recordDeviceReplies } from "../repositories/deviceRepository.js";
import { privateInterfaces } from "./hostNetwork.js";

const pending = new Map();

async function checkInventory(ownerId) {
  const prefixOf = (ip) => ip.slice(0, ip.lastIndexOf("."));
  const prefixes = new Set(privateInterfaces()
    .filter(({ canScan }) => canScan)
    .map(({ address }) => prefixOf(address)));
  const devices = await listDevices(ownerId);
  const targets = devices.map(({ ipAddress }) => ipAddress).filter((ip) =>
    isPrivateIPv4(ip) && prefixes.has(prefixOf(ip)) && !ip.endsWith(".0") && !ip.endsWith(".255"),
  );

  const results = await checkAddresses(targets);
  const replies = results.filter(({ result }) => result === "reply");
  await recordDeviceReplies(ownerId, replies);
  return replies.length ? listDevices(ownerId) : devices;
}

export function runInitialDeviceCheck(ownerId) {
  if (!pending.has(ownerId)) {
    pending.set(ownerId, checkInventory(ownerId).finally(() => pending.delete(ownerId)));
  }
  return pending.get(ownerId);
}
