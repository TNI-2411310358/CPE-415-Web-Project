import { isPrivateIPv4 } from "../../check-devices.mjs";
import { networkInterfaces } from "node:os";

export function readHostInterfaces() {
  return Object.entries(networkInterfaces()).map(([name, addresses]) => ({
    name,
    addresses: addresses.map(({ address, family, cidr, mac, internal }) => ({
      address, family, cidr, mac, internal,
    })),
  }));
}

export function privateInterfaces() {
  return readHostInterfaces().flatMap(({ name, addresses }) =>
    addresses
      .filter(({ address, internal }) => !internal && isPrivateIPv4(address))
      .map(({ address, cidr }) => ({
        name, address, cidr, canScan: process.platform === "linux" && Boolean(cidr?.endsWith("/24")),
      })),
  );
}
