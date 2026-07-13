import { Router } from "express";
import { z } from "zod";
import { requireAuth, AuthedRequest } from "../middleware/requireAuth";
import { UserModel } from "../infrastructure/db/mongoose/models/UserModel";
import { BusinessModel } from "../infrastructure/db/mongoose/models/BusinessModel";

export const profileRouter = Router();

type AvailabilityItem = {
  day: string;
  opensAt: string;
  closesAt: string;
  isClosed: boolean;
};

const updateSchema = z.object({
  user: z
    .object({
      firstName: z.string().trim().min(1).max(60),
      lastName: z.string().trim().min(1).max(60),
      email: z.string().trim().email().max(120),
    })
    .optional(),
  business: z
    .object({
      name: z.string().trim().min(1).max(120),
      ownerName: z.string().trim().min(1).max(120),
      phone: z.string().trim().min(1).max(30),
      businessEmail: z.string().trim().email().max(120),
      formattedAddress: z.string().trim().min(1).max(200),
      street: z.string().trim().min(1).max(120),
      city: z.string().trim().min(1).max(80),
      province: z.string().trim().min(1).max(80),
      country: z.string().trim().min(1).max(80),
      postalCode: z.string().trim().min(1).max(20),
      lat: z.number(),
      lng: z.number(),
    })
    .optional(),
});

async function loadProfile(userId: string) {
  const user = await UserModel.findById(userId)
    .select("firstName lastName email createdAt")
    .lean<{
      _id: unknown;
      firstName: string;
      lastName: string;
      email: string;
      createdAt: Date;
    } | null>();

  const business = await BusinessModel.findOne({ ownerId: userId })
    .select(
      "name ownerName phone businessEmail formattedAddress street city province country postalCode lat lng availability createdAt"
    )
    .lean<{
      _id: unknown;
      name: string;
      ownerName: string;
      phone: string;
      businessEmail: string;
      formattedAddress: string;
      street: string;
      city: string;
      province: string;
      country: string;
      postalCode: string;
      lat: number;
      lng: number;
      availability: AvailabilityItem[];
      createdAt: Date;
    } | null>();

  return { user, business };
}

function serializeProfile(
  user: NonNullable<Awaited<ReturnType<typeof loadProfile>>["user"]>,
  business: Awaited<ReturnType<typeof loadProfile>>["business"]
) {
  return {
    user: {
      id: String(user._id),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      createdAt: user.createdAt,
    },
    business: business
      ? {
          id: String(business._id),
          name: business.name,
          ownerName: business.ownerName,
          phone: business.phone,
          businessEmail: business.businessEmail,
          formattedAddress: business.formattedAddress,
          street: business.street,
          city: business.city,
          province: business.province,
          country: business.country,
          postalCode: business.postalCode,
          lat: business.lat,
          lng: business.lng,
          availability: business.availability,
          createdAt: business.createdAt,
        }
      : null,
  };
}

profileRouter.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const { user, business } = await loadProfile(req.auth!.sub);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(serializeProfile(user, business));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

profileRouter.patch("/me", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const parsed = updateSchema.parse(req.body);

    if (parsed.user) {
      await UserModel.findByIdAndUpdate(req.auth!.sub, {
        firstName: parsed.user.firstName,
        lastName: parsed.user.lastName,
        email: parsed.user.email.toLowerCase(),
      });
    }

    if (parsed.business) {
      await BusinessModel.findOneAndUpdate(
        { ownerId: req.auth!.sub },
        {
          name: parsed.business.name,
          ownerName: parsed.business.ownerName,
          phone: parsed.business.phone,
          businessEmail: parsed.business.businessEmail.toLowerCase(),
          formattedAddress: parsed.business.formattedAddress,
          street: parsed.business.street,
          city: parsed.business.city,
          province: parsed.business.province,
          country: parsed.business.country,
          postalCode: parsed.business.postalCode,
          lat: parsed.business.lat,
          lng: parsed.business.lng,
        }
      );
    }

    const { user, business } = await loadProfile(req.auth!.sub);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(serializeProfile(user, business));
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.issues });
    }

    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: number }).code === 11000
    ) {
      return res.status(409).json({ error: "Email already in use" });
    }

    res.status(500).json({ error: "Server error" });
  }
});
