import { Router } from "express";
import { isIP } from "node:net";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { createDevice, listDevices, updateDevice } from "../repositories/deviceRepository.js";
import { runInitialDeviceCheck } from "../services/initialDeviceCheck.js";

const router = Router();
const deviceTypes = new Set(["Router", "Switch", "Server", "Access Point", "Other"]);

router.use(authMiddleware);
router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/", async (req, res) => {
  res.json(await listDevices(req.user.id));
});

router.post("/initial-check", async (req, res) => {
  res.json(await runInitialDeviceCheck(req.user.id));
});

function validateDevice(req, res, next) {
  const { name, type, ipAddress, location = "" } = req.body ?? {};
  if (typeof name !== "string" || !name.trim() || [...name.trim()].length > 100 ||
      !deviceTypes.has(type) ||
      typeof ipAddress !== "string" || !isIP(ipAddress.trim()) || ipAddress.includes("%") ||
      typeof location !== "string" || [...location.trim()].length > 150) {
    return res.status(400).json({ code: "invalidDevice" });
  }

  res.locals.device = {
    name: name.trim(), type, ipAddress: ipAddress.trim(), location: location.trim(),
  };
  next();
}

router.post("/", validateDevice, async (req, res) => {
  const device = await createDevice(req.user.id, res.locals.device);
  res.status(201).json(device);
});

router.put("/:id", validateDevice, async (req, res) => {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || id < 1 || id > 4294967295) {
    return res.status(404).json({ code: "notFound" });
  }

  const device = await updateDevice(req.user.id, id, res.locals.device);
  if (!device) return res.status(404).json({ code: "notFound" });
  res.json(device);
});

router.use((error, _req, res, _next) => {
  if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ code: "duplicateIp" });
  console.error("Device inventory error:", error.code ?? error.name);
  res.status(500).json({ code: "requestFailed" });
});

export default router;
