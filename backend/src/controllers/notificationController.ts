import type { Request, Response } from "express";
import * as notificationService from "../services/notificationService";
import { handleControllerError } from "../lib/httpError";

export async function listNotifications(req: Request, res: Response): Promise<void> {
  try {
    const limit =
      typeof req.query.limit === "string" ? req.query.limit : undefined;
    const data = await notificationService.listForUser(req.userId, limit);
    res.json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function markAllRead(req: Request, res: Response): Promise<void> {
  try {
    const data = await notificationService.markAllReadForUser(req.userId);
    res.json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function markOneRead(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id;
    const idStr = Array.isArray(id) ? id[0] : id;
    const data = await notificationService.markOneReadForUser(
      req.userId,
      idStr,
    );
    res.json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}
