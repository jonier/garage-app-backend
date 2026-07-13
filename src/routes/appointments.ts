import { Router } from "express";
import { z } from "zod";
import { requireAuth, AuthedRequest } from "../middleware/requireAuth";
import { sanitizeObject } from "../infrastructure/security/sanitize";
import { BusinessModel } from "../infrastructure/db/mongoose/models/BusinessModel";
import { AppointmentModel } from "../infrastructure/db/mongoose/models/AppointmentModel";

export const appointmentsRouter = Router();

const createSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  customer: z.string().min(2).max(120),
  service: z.string().min(2).max(120),
  notes: z.string().max(500).optional().default(""),
});

async function resolveBusinessIdByUserId(userId: string): Promise<string> {
  const business = await BusinessModel.findOne({ ownerId: userId })
    .select("_id")
    .lean<{ _id: unknown } | null>();
  if (!business) {
    throw new Error("Business not found for current user");
  }
  return String(business._id);
}

appointmentsRouter.get("/", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const businessId = await resolveBusinessIdByUserId(req.auth!.sub);

    const date = typeof req.query.date === "string" ? req.query.date : undefined;

    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "Invalid date format" });
    }

    const query = date ? { businessId, date } : { businessId };

    const appointments = await AppointmentModel.find(query)
      .sort({ date: 1, time: 1 })
      .lean();

    res.json(
      appointments.map((appt) => ({
        id: String(appt._id),
        date: appt.date,
        time: appt.time,
        customer: appt.customer,
        service: appt.service,
        notes: appt.notes || "",
      }))
    );
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "Business not found for current user") {
      return res.status(404).json({ error: err.message });
    }

    res.status(500).json({ error: "Server error" });
  }
});

appointmentsRouter.post("/", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const businessId = await resolveBusinessIdByUserId(req.auth!.sub);

    const raw = sanitizeObject(req.body);
    const dto = createSchema.parse(raw);

    const created = await AppointmentModel.create({
      businessId,
      date: dto.date,
      time: dto.time,
      customer: dto.customer,
      service: dto.service,
      notes: dto.notes,
    });

    res.status(201).json({
      id: String(created._id),
      date: created.date,
      time: created.time,
      customer: created.customer,
      service: created.service,
      notes: created.notes || "",
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "Business not found for current user") {
      return res.status(404).json({ error: err.message });
    }

    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.issues });
    }

    res.status(500).json({ error: "Server error" });
  }
});
