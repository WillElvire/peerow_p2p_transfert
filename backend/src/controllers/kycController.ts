import type { Request, Response } from "express";
import * as kycService from "../services/kycService";
import { handleControllerError } from "../lib/httpError";

export async function getKyc(req: Request, res: Response): Promise<void> {
  try {
    const data = await kycService.getKycForUser(req.userId);
    res.json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function patchKyc(req: Request, res: Response): Promise<void> {
  try {
    const data = await kycService.patchKycDraft(
      req.userId,
      req.body as Record<string, unknown>,
    );
    res.json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function submitKyc(req: Request, res: Response): Promise<void> {
  try {
    const data = await kycService.submitKycForUser(
      req.userId,
      req.body as Record<string, unknown>,
    );
    res.json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function demoApproveKyc(req: Request, res: Response): Promise<void> {
  try {
    const data = await kycService.demoApproveKycForUser(req.userId);
    res.json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}
