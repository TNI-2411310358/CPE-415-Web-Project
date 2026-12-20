import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import networkRoutes from "./routes/networkRoutes.js";
import deviceRoutes from "./routes/deviceRoutes.js";

const app = express();

app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/network", networkRoutes);
app.use("/api/devices", deviceRoutes);

export default app;
