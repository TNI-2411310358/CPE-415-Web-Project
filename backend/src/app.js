import express from "express";
import authRoutes from "./routes/authRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import networkRoutes from "./routes/networkRoutes.js";
import deviceRoutes from "./routes/deviceRoutes.js";

const app = express();
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "16kb" }));
app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/network", networkRoutes);
app.use("/api/devices", deviceRoutes);

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const status = [400, 413, 415].includes(error.status) ? error.status : 500;
  if (status === 500) console.error("Unhandled API error");
  res.status(status).json({ code: "requestFailed" });
});

export default app;
