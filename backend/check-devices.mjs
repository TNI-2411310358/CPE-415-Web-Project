import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);

async function checkDevice(ip) {
  const version = isIP(ip);
  if (!version) {
    throw new Error("Enter a valid IPv4 or IPv6 management address.");
  }

  const checkedAt = new Date().toISOString();

  try {
    const { stdout } = await run(
      "ping",
      [version === 6 ? "-6" : "-4", "-n", "-c", "1", "-W", "2", ip],
      { timeout: 4000, env: { PATH: process.env.PATH, LC_ALL: "C" } },
    );

    const replyTime = stdout.match(/\btime=([\d.]+)\s*ms/);

    return {
      ip,
      result: "reply",
      checkedAt,
      responseMs: replyTime ? Number(replyTime[1]) : null,
    };
  } catch (error) {
    if (error.code !== 1) throw error;

    return { ip, result: "no_reply", checkedAt, responseMs: null };
  }
}

export function isPrivateIPv4(ip) {
  if (typeof ip !== "string" || isIP(ip) !== 4) return false;
  const [first, second] = ip.split(".").map(Number);
  return first === 10
    || (first === 172 && second >= 16 && second <= 31)
    || (first === 192 && second === 168);
}

function getScanTargets(ip) {
  if (!isPrivateIPv4(ip)) {
    throw new Error("Scan mode accepts only 10.x.x.x, 172.16–31.x.x, or 192.168.x.x.");
  }

  const prefix = ip.split(".").slice(0, 3).join(".");
  return Array.from({ length: 254 }, (_, index) => `${prefix}.${index + 1}`);
}

async function collectCheck(ip, onError) {
  try {
    const result = await checkDevice(ip);
    return result;
  } catch (error) {
    onError(ip, error);
    return { ip, result: "check_error", checkedAt: new Date().toISOString(), responseMs: null };
  }
}

async function saveScan(scan) {
  const directory = new URL("./scan-results/", import.meta.url);
  const output = new URL("latest.json", directory);
  const temporary = new URL(`${randomUUID()}.tmp`, directory);

  await mkdir(directory, { recursive: true, mode: 0o700 });
  try {
    await writeFile(temporary, JSON.stringify(scan, null, 2) + "\n", { flag: "wx", mode: 0o600 });
    await rename(temporary, output);
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function checkAddresses(targets, {
  onResult = () => {},
  onError = () => {},
  keepResult = () => true,
  concurrency = 16,
} = {}) {
  const results = [];
  let next = 0;

  async function worker() {
    while (next < targets.length) {
      const index = next++;
      const result = await collectCheck(targets[index], onError);
      onResult(result);
      if (keepResult(result)) results[index] = result;
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, targets.length) }, worker));
  return results.flat();
}

export async function scanSubnet(ip, callbacks) {
  const targets = getScanTargets(ip);
  const startedAt = new Date().toISOString();
  const results = await checkAddresses(targets, {
    ...callbacks,
    concurrency: 32,
    keepResult: ({ result }) => result === "reply",
  });
  const scan = {
    inputIp: ip,
    subnet: `${targets[0].split(".").slice(0, 3).join(".")}.0/24`,
    startedAt,
    completedAt: new Date().toISOString(),
    results,
  };
  await saveScan(scan);
  return scan;
}

async function main(args) {
  const onError = (ip, error) => {
    console.error(`Could not check ${ip}: ${error.message}`);
    process.exitCode = 1;
  };
  const onResult = (result) => {
    if (result.result !== "check_error") console.log(JSON.stringify(result));
  };

  if (args[0] === "--scan" && args.length === 2) {
    await scanSubnet(args[1], {
      onResult: (result) => { if (result.result === "reply") onResult(result); },
      onError,
    });
    console.error("Scan results saved to backend/scan-results/latest.json");
  } else if (args.length && args[0] !== "--scan") {
    for (const ip of args) {
      onResult(await collectCheck(ip, onError));
    }
  } else {
    console.error("Usage: node check-devices.mjs <management-ip> [...]");
    console.error("       node check-devices.mjs --scan <private-ipv4>");
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
