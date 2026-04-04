import { Router } from "express";
import * as transactionController from "../controllers/transactionController";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.use(requireAuth);

router.post("/", transactionController.createTransaction);
router.get("/", transactionController.listTransactions);

export default router;
