import type { Response } from "express";
import { ServiceError } from "../services/errors";
import { mapMongoClientError } from "./mongoClientErrors";

export function handleControllerError(res: Response, err: unknown): void {
  if (err instanceof ServiceError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  const mongoErr = mapMongoClientError(err);
  if (mongoErr) {
    res.status(mongoErr.statusCode).json({ error: mongoErr.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "Erreur serveur" });
}
