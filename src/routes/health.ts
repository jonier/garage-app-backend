import { Router } from "express";
import { connectMongo } from "../infrastructure/db/mongoose/connection";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  await connectMongo();
  res.json({ ok: true, message: "Mongo connected" });
});
