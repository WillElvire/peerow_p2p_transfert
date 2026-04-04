import type { Request, Response, NextFunction } from "express";
import { verifyUserToken } from "../lib/jwt";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  const token =
    typeof header === "string" && header.startsWith("Bearer ")
      ? header.slice(7)
      : null;
  if (!token) {
    res.status(401).json({ error: "Authentification requise" });
    return;
  }
  try {
    const { sub } = verifyUserToken(token);
    req.userId = sub;
    next();
  } catch {
    res.status(401).json({ error: "Session invalide ou expirée" });
  }
}
