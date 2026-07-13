import { Router } from "express";
import { requireAuth, AuthedRequest } from "../middleware/requireAuth";
import { BusinessModel } from "../infrastructure/db/mongoose/models/BusinessModel";

export const businessRouter = Router();

type BusinessLocationDTO = {
  id: string;
  name: string;
  formattedAddress: string;
  city: string;
  province: string;
  country: string;
  lat: number;
  lng: number;
};

businessRouter.get("/locations", async (_req, res) => {
  try {
    const businesses = await BusinessModel.find({})
      .select("name formattedAddress city province country lat lng")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean<Array<{
        _id: unknown;
        name: string;
        formattedAddress: string;
        city: string;
        province: string;
        country: string;
        lat: number;
        lng: number;
      }>>();

    const locations: BusinessLocationDTO[] = businesses.map((business) => ({
      id: String(business._id),
      name: business.name,
      formattedAddress: business.formattedAddress,
      city: business.city,
      province: business.province,
      country: business.country,
      lat: business.lat,
      lng: business.lng,
    }));

    res.status(200).json(locations);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

businessRouter.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const business = await BusinessModel.findOne({ ownerId: req.auth!.sub })
      .select("name formattedAddress city province country lat lng")
      .lean<{
        _id: unknown;
        name: string;
        formattedAddress: string;
        city: string;
        province: string;
        country: string;
        lat: number;
        lng: number;
      } | null>();

    if (!business) {
      return res.status(404).json({ error: "Business not found" });
    }

    res.json({
      id: String(business._id),
      name: business.name,
      formattedAddress: business.formattedAddress,
      city: business.city,
      province: business.province,
      country: business.country,
      lat: business.lat,
      lng: business.lng,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});
