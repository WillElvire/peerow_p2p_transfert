import type { Request, Response } from "express";
import * as authService from "../services/authService";
import { handleControllerError } from "../lib/httpError";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    const result = await authService.getMe(req.userId);
    res.json(result);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function patchMe(req: Request, res: Response): Promise<void> {
  try {
    const result = await authService.updateMe(req.userId, req.body);
    res.json(result);
  } catch (err) {
    handleControllerError(res, err);
  }
}
