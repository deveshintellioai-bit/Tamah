import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import aiRoutes from "./routes/ai.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
});

// AI routes
app.use("/api", aiRoutes);

app.listen(config.port, () => {
    console.log(`Tamah backend running on http://localhost:${config.port}`);
});
