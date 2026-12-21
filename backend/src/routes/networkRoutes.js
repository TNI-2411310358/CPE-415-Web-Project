import { Router } from "express";
import { checkAddresses, scanSubnet } from "../../check-devices.mjs";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { listDevices, recordDeviceChecks } from "../repositories/deviceRepository.js";
import { privateInterfaces } from "../services/hostNetwork.js";

import { readMonitoring, saveMonitoring } from "../repositories/monitoringRepository.js";
import { CHECK_INTERVAL_MINUTES, canCheckAddress, monitoringNetworks } from "../services/monitoringNetwork.js";

const router = Router();
let scanning = false;

router.use(authMiddleware, allowRoles("admin"));
router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/host", (_req, res) => {
  res.json({ interfaces: privateInterfaces() });
});

router.get("/monitoring", async (_req, res) => {
  const settings = await readMonitoring();
  res.json({ ...settings, interfaces: privateInterfaces(), intervalMinutes: CHECK_INTERVAL_MINUTES });
});

router.put("/monitoring", async (req, res) => {
  const network = privateInterfaces().find(({ canScan, name, address }) =>
    canScan && name === req.body?.name && address === req.body?.address,
  );
  if (!network) return res.status(400).json({ code: "invalidNetwork" });
  await saveMonitoring(network.name, network.address);
  res.json(await readMonitoring());
});

router.post("/monitoring/test", async (req, res) => {
  const ip = req.body?.ip;
  if (!canCheckAddress(ip, await monitoringNetworks())) {
    return res.status(400).json({ code: "invalidNetwork" });
  }
  const [result] = await checkAddresses([ip]);
  res.json(result);
});

router.post("/scan", async (req, res) => {
  const network = privateInterfaces().find(({ address, canScan }) =>
    canScan && address === req.body?.address,
  );

  if (!network) return res.status(400).json({ code: "invalidNetwork" });
  if (scanning) return res.status(409).json({ code: "scanRunning" });

  scanning = true;
  try {
    const savedIps = new Set((await listDevices(req.user.id)).map(({ ipAddress }) => ipAddress));
    const savedChecks = [];
    const scan = await scanSubnet(network.address, {
      onResult: (check) => { if (savedIps.has(check.ip)) savedChecks.push(check); },
    });
    await recordDeviceChecks(req.user.id, savedChecks);

    const devicesByIp = new Map((await listDevices(req.user.id)).map((device) => [device.ipAddress, device]));
    res.json({
      ...scan,
      results: scan.results.map((result) => {
        const device = devicesByIp.get(result.ip);
        return {
          ...result,
          device: device ? {
            id: device.id, name: device.name, type: device.type, status: device.status,
            lastSeenAt: device.lastSeenAt, lastCheckedAt: device.lastCheckedAt,
            lastCheckResult: device.lastCheckResult,
          } : null,
        };
      }),
    });
  } finally {
    scanning = false;
  }
});

router.use((error, _req, res, _next) => {
  console.error("Network discovery error:", error.message);
  res.status(500).json({ code: "requestFailed" });
});

export default router;
