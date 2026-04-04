import type { Request, Response } from "express";
import * as transactionService from "../services/transactionService";
import { handleControllerError } from "../lib/httpError";

export async function createTransaction(req: Request, res: Response): Promise<void> {
  try {
    const data = await transactionService.createTransfer(
      req.userId,
      req.body as Record<string, unknown>,
    );
    res.status(201).json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}

export async function listTransactions(req: Request, res: Response): Promise<void> {
  try {
    const data = await transactionService.listTransactionsForUser(req.userId, {
      page: typeof req.query.page === "string" ? req.query.page : undefined,
      limit: typeof req.query.limit === "string" ? req.query.limit : undefined,
      status: typeof req.query.status === "string" ? req.query.status : undefined,
    });
    res.json(data);
  } catch (err) {
    handleControllerError(res, err);
  }
}
