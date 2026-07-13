import { Router } from "express";
import { z } from "zod";
import { sanitizeObject } from "../infrastructure/security/sanitize";
import { GetAddressFromGoogleUseCase } from "../application/usecases/GetAddressFromGoogleUseCase";

export const mapsRouter = Router();

const schema = z.object({
  address: z.string().min(5),
});

mapsRouter.post("/", async (req, res) => {
  try {
    const body = sanitizeObject(req.body);
    const validated = schema.parse(body);

    const usecase = new GetAddressFromGoogleUseCase();
    const result = await usecase.execute(validated.address);

    res.json(result);
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.issues });
    }

    res.status(500).json({ error: err instanceof Error ? err.message : "Server error" });
  }
});
