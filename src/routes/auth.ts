import { Router } from "express";
import { z } from "zod";
import { sanitizeObject } from "../infrastructure/security/sanitize";
import { connectMongo } from "../infrastructure/db/mongoose/connection";
import { MongooseUserRepository } from "../infrastructure/repositories/MongooseUserRepository";
import { MongooseBusinessRepository } from "../infrastructure/repositories/MongooseBusinessRepository";
import { RegisterBusinessOwnerUseCase } from "../application/usecases/RegisterBusinessOwnerUseCase";
import { LoginUserUseCase } from "../application/usecases/LoginUserUseCase";
import { signAuthToken } from "../infrastructure/security/jwt";

export const authRouter = Router();

const addressSchema = z.object({
  formattedAddress: z.string().min(5),
  streetNumber: z.string().optional().default(""),
  route: z.string().optional().default(""),
  city: z.string().min(1),
  province: z.string().min(1),
  country: z.string().min(1),
  postalCode: z.string().min(1),
  lat: z.number(),
  lng: z.number(),
});

const registerSchema = z.object({
  address: addressSchema,
  availability: z
    .array(
      z.object({
        day: z.enum([
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ]),
        opensAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        closesAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        isClosed: z.boolean().default(false),
      })
    )
    .optional()
    .default([]),
  businessName: z.string().min(2).max(120),
  ownerName: z.string().min(2).max(120),
  phone: z.string().min(5).max(30),
  businessEmail: z.string().email().max(120),

  firstName: z.string().min(2).max(60),
  lastName: z.string().min(2).max(60),
  email: z.string().email().max(120),
  password: z.string().min(8).max(200),
});

authRouter.post("/register", async (req, res) => {
  try {
    await connectMongo();

    const raw = sanitizeObject(req.body);
    const dto = registerSchema.parse(raw);

    const usecase = new RegisterBusinessOwnerUseCase(
      new MongooseUserRepository(),
      new MongooseBusinessRepository()
    );

    const result = await usecase.execute(dto);

    res.status(201).json(result);
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.issues });
    }

    res.status(500).json({ error: err instanceof Error ? err.message : "Server error" });
  }
});

const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(200),
});

authRouter.post("/login", async (req, res) => {
  try {
    await connectMongo();

    const raw = sanitizeObject(req.body);
    const dto = loginSchema.parse(raw);

    const useCase = new LoginUserUseCase(new MongooseUserRepository());
    const user = await useCase.execute(dto);

    const token = signAuthToken({ sub: user.id, email: user.email });

    res.status(200).json({ user, token });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.issues });
    }

    if (err instanceof Error && err.message === "Invalid credentials") {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    res.status(500).json({ error: "Server error" });
  }
});
