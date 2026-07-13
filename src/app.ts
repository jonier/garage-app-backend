import express from "express";
import cors from "cors";
import { healthRouter } from "./routes/health";
import { mapsRouter } from "./routes/maps";
import { authRouter } from "./routes/auth";
import { appointmentsRouter } from "./routes/appointments";
import { businessRouter } from "./routes/business";
import { profileRouter } from "./routes/profile";

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN?.split(",") ?? "*" }));
  app.use(express.json());

  app.use("/api/health", healthRouter);
  app.use("/api/maps", mapsRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/appointments", appointmentsRouter);
  app.use("/api/business", businessRouter);
  app.use("/api/profile", profileRouter);

  return app;
}
