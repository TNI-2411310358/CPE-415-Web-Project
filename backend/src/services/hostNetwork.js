import { networkInterfaces } from "node:os";

export function readHostInterfaces() {
  return Object.entries(networkInterfaces()).map(([name, addresses]) => ({
    name,
    addresses: addresses.map(({ address, family, cidr, mac, internal }) => ({
      address, family, cidr, mac, internal,
    })),
  }));
}
