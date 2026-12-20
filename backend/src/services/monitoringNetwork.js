import { isPrivateIPv4 } from "../../check-devices.mjs";
import { readMonitoring } from "../repositories/monitoringRepository.js";
import { privateInterfaces } from "./hostNetwork.js";

export const CHECK_INTERVAL_MINUTES = 5;

export function prefixOf(ip) {
  return ip.slice(0, ip.lastIndexOf("."));
}

export function canCheckAddress(ip, networks) {
  return isPrivateIPv4(ip) && !ip.endsWith(".0") && !ip.endsWith(".255") &&
    networks.some(({ address }) => prefixOf(address) === prefixOf(ip));
}

export async function monitoringNetworks() {
  const settings = await readMonitoring();
  return privateInterfaces().filter(({ canScan, name, address }) =>
    canScan && (settings.address === null || (name === settings.name && address === settings.address)),
  );
}
