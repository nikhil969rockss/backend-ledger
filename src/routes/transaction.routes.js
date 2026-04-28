import express from "express";
import {
  authMiddleware,
  authSystemUserMiddleware,
} from "../middleware/auth.middleware.js";
import {
  createTransactionController,
  createInitialFundsTransactionController,
} from "../controllers/transaction.controller.js";

const transactionRoutes = express.Router();

/**
 * - POST /api/transactions/
 * - Create a new transaction
 */

transactionRoutes.post("/", authMiddleware, createTransactionController);

/**
 * - POST /api/transactions/system/initial-funds
 * - Create initial funds transaction from system user
 */
transactionRoutes.post(
  "/system/initial-funds",
  authSystemUserMiddleware,
  createInitialFundsTransactionController,
);

export default transactionRoutes;
