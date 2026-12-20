import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { release } from "node:os";
import { pathToFileURL } from "node:url";
import { readHostInterfaces } from "./src/services/hostNetwork.js";
import { promisify } from "node:util";

const run = promisify(execFile);
const isWsl = process.platform === "linux" && /microsoft/i.test(release());
const windowsRouteCommand = [
  "Get-NetRoute -ErrorAction Stop",
  "Where-Object { $_.DestinationPrefix -in '0.0.0.0/0','::/0' }",
  "Select-Object DestinationPrefix,InterfaceAlias,NextHop,RouteMetric",
  "ConvertTo-Json -Compress",
].join(" | ");

async function collectCommand(command, args, parse, warnings) {
  try {
    const { stdout } = await run(command, args, { timeout: 5000, windowsHide: true });
    return parse(stdout);
  } catch {
    warnings.push(`Could not collect output from ${command} ${args.join(" ")}.`);
    return null;
  }
}

async function main() {
  const warnings = [];
  const interfaces = readHostInterfaces();

  let defaultRoutes = null;
  if (process.platform === "linux") {
    defaultRoutes = {};
    for (const [family, flag] of [["ipv4", "-4"], ["ipv6", "-6"]]) {
      const routes = await collectCommand(
        "ip", ["-j", flag, "route", "show", "default"], JSON.parse, warnings,
      );
      defaultRoutes[family] = routes?.map(({ dev, gateway, metric }) => ({
        interface: dev,
        gateway: gateway ?? null,
        metric: metric ?? null,
      })) ?? null;
    }
  }

  let windows = null;
  if (process.platform === "win32" || isWsl) {
    const ipconfig = await collectCommand("ipconfig.exe", ["/all"], (output) => output.trim(), warnings);
    const routes = await collectCommand(
      "powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", windowsRouteCommand],
      (output) => output.trim() ? [JSON.parse(output)].flat() : [], warnings,
    );
    const windowsRoutes = routes && { ipv4: [], ipv6: [] };
    for (const route of routes ?? []) {
      const family = route.DestinationPrefix === "::/0" ? "ipv6" : "ipv4";
      windowsRoutes[family].push({
        interface: route.InterfaceAlias,
        gateway: route.NextHop,
        metric: route.RouteMetric,
      });
    }
    windows = { ipconfig, defaultRoutes: windowsRoutes };
    if (process.platform === "win32") defaultRoutes = windowsRoutes;
  }

  const snapshot = {
    capturedAt: new Date().toISOString(),
    runtime: isWsl ? "wsl" : process.platform,
    interfaces,
    defaultRoutes,
    windows,
    warnings,
  };

  const directory = new URL("./host-config/", import.meta.url);
  const temporary = new URL(`${randomUUID()}.tmp`, directory);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  try {
    await writeFile(temporary, JSON.stringify(snapshot, null, 2) + "\n", {
      flag: "wx",
      mode: 0o600,
    });
    await rename(temporary, new URL("latest.json", directory));
  } finally {
    await rm(temporary, { force: true });
  }

  const routes = Object.values(defaultRoutes ?? {}).flatMap((entries) => entries ?? []);
  const defaultInterfaces = [...new Set(routes.map((route) => route.interface).filter(Boolean))];

  console.log("Host network configuration saved to backend/host-config/latest.json");
  if (defaultInterfaces.length) {
    console.log(`Default-route interface(s): ${defaultInterfaces.join(", ")}`);
  }
  for (const warning of warnings) console.error(warning);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main();
  } catch (error) {
    console.error(`Could not save host network configuration: ${error.message}`);
    process.exitCode = 1;
  }
}
