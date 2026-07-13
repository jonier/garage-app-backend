import { NextFunction, Request, Response } from "express";
import { verifyAuthToken, AuthTokenPayload } from "../infrastructure/security/jwt";

export type AuthedRequest = Request & { auth?: AuthTokenPayload };

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    req.auth = verifyAuthToken(token);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}
