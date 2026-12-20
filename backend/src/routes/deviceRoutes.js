import { Router } from "express";
import { isIP } from "node:net";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { createDevice, listDevices } from "../repositories/deviceRepository.js";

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

router.post("/", async (req, res) => {
  const { name, type, ipAddress, location = "" } = req.body ?? {};
  if (typeof name !== "string" || !name.trim() || [...name.trim()].length > 100 ||
      !deviceTypes.has(type) ||
      typeof ipAddress !== "string" || !isIP(ipAddress.trim()) || ipAddress.includes("%") ||
      typeof location !== "string" || [...location.trim()].length > 150) {
    return res.status(400).json({ code: "invalidDevice" });
  }

  try {
    const device = await createDevice(req.user.id, {
      name: name.trim(), type, ipAddress: ipAddress.trim(), location: location.trim(),
    });
    res.status(201).json(device);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ code: "duplicateIp" });
    throw error;
  }
});

router.use((error, _req, res, _next) => {
  console.error("Device inventory error:", error.code ?? error.name);
  res.status(500).json({ code: "requestFailed" });
});

export default router;
