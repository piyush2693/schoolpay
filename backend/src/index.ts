import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { prisma } from "./db/prisma";
import { redisConnection } from "./db/redis";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(pinoHttp());

// Health check — deploy platforms (Railway/Render) and uptime monitors hit this.
// It actually verifies both dependencies, not just "the process is alive".
app.get("/health", async (_req, res) => {
  const checks: Record<string, "ok" | "down"> = { database: "down", redis: "down" };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = "ok";
  } catch {
    checks.database = "down";
  }

  try {
    const pong = await redisConnection.ping();
    checks.redis = pong === "PONG" ? "ok" : "down";
  } catch {
    checks.redis = "down";
  }

  const allOk = Object.values(checks).every((v) => v === "ok");
  res.status(allOk ? 200 : 503).json({
    status: allOk ? "ok" : "degraded",
    checks,
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (_req, res) => {
  res.json({ service: "schoolpay-api", version: "0.1.0" });
});

// Routes for auth, fee engine, payments, etc. are added in later phases
// (Phase 1 onward) — this file stays intentionally minimal for Phase 0.

const port = env.PORT;
app.listen(port, () => {
  console.log(`🚀 SchoolPay API listening on port ${port} (${env.NODE_ENV})`);
});

process.on("SIGTERM", async () => {
  console.log("SIGTERM received — shutting down gracefully");
  await prisma.$disconnect();
  redisConnection.disconnect();
  process.exit(0);
});
