import { Router } from "express";
import { isPrivateIPv4, scanSubnet } from "../../check-devices.mjs";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { readHostInterfaces } from "../services/hostNetwork.js";

const router = Router();
let scanning = false;

function privateInterfaces() {
  return readHostInterfaces().flatMap(({ name, addresses }) =>
    addresses
      .filter(({ address, internal }) => !internal && isPrivateIPv4(address))
      .map(({ address, cidr }) => ({
        name, address, cidr, canScan: process.platform === "linux" && Boolean(cidr?.endsWith("/24")),
      })),
  );
}

router.use(authMiddleware, allowRoles("admin"));
router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/host", (_req, res) => {
  res.json({ interfaces: privateInterfaces() });
});

router.post("/scan", async (req, res) => {
  const network = privateInterfaces().find(({ address, canScan }) =>
    canScan && address === req.body?.address,
  );

  if (!network) return res.status(400).json({ code: "invalidNetwork" });
  if (scanning) return res.status(409).json({ code: "scanRunning" });

  scanning = true;
  try {
    const scan = await scanSubnet(network.address);
    res.json(scan);
  } finally {
    scanning = false;
  }
});

router.use((error, _req, res, _next) => {
  console.error("Network discovery error:", error.message);
  res.status(500).json({ code: "requestFailed" });
});

export default router;
