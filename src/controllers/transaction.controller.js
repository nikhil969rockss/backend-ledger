import mongoose from "mongoose";

import ApiError from "../lib/ApiError.js";
import ApiResponse from "../lib/ApiResponse.js";
import asyncHandler from "../lib/asyncHandler.js";
import { getUserAccountByUserId } from "../services/account.service.js";
import {
  getTransaction,
  createTransaction,
  updateTransaction,
} from "../services/transaction.service.js";
import { createLedgerEntry } from "../services/ledger.service.js";
import { sendTransactionEmail } from "../services/email.service.js";

/**
 * - Create a new transaction
 * THE 10-STEP TRANSFER FLOW:
 * 1. Validate request
 * 2. Validate idempotency key
 * 3. Check account status
 * 4. Derive sender balance from ledger
 * 5. Create transaction (PENDING)
 * 6. Create DEBIT ledger entry
 * 7. Create CREDIT ledger entry
 * 8. Mark transaction COMPLETED
 * 9. Commit MongoDB session
 * 10. Send email notification
 */

export const createTransactionController = asyncHandler(
  async (req, res, next) => {
    const user = req.user;
    /**
     * 1. Validate request
     */
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
      throw new ApiError(
        400,
        "fromAccount, toAccount, amount, idempotencyKey are required",
      );
    }
    const fromUserAccount = await getUserAccountByUserId({ id: fromAccount });
    const toUserAccount = await getUserAccountByUserId({ id: toAccount });

    if (!fromUserAccount || !toUserAccount) {
      throw new ApiError(404, "Invalid fromAccount or toAccount");
    }

    /**
     * 2. Validate idempotency key
     */

    const isTransactionAlreadyExists = await getTransaction({ idempotencyKey });

    if (isTransactionAlreadyExists) {
      // if transaction completed
      if (isTransactionAlreadyExists.status === "COMPLETED") {
        return res.status(200).json(
          new ApiResponse(200, "Transaction already completed", {
            transactionDetails: isTransactionAlreadyExists,
          }),
        );
      }

      // if transaction pending
      if (isTransactionAlreadyExists.status === "PENDING") {
        return res
          .status(200)
          .json(new ApiResponse(200, "Transaction is still in progress"));
      }

      // if transaction failed
      if (isTransactionAlreadyExists.status === "FAILED") {
        throw new ApiError(500, "Transaction failed, please try again");
      }

      // if transaction reversed
      if (isTransactionAlreadyExists.status === "REVERSED") {
        throw new ApiError(500, "Transaction reversed, please try again");
      }
    }

    /**
     * 3. Check account status
     */

    if (
      fromUserAccount.status !== "ACTIVE" ||
      toUserAccount.status !== "ACTIVE"
    ) {
      throw new ApiError(
        400,
        "Both fromAccount and toAccount must be ACTIVE to process transaction",
      );
    }

    /**
     * 4. Derive sender balance from ledger
     */

    const fromUserAccountBalance = await fromUserAccount.getBalance();

    if (fromUserAccountBalance < amount) {
      throw new ApiError(
        400,
        `Insufficient balance. Current balance is ${balance}. Requested amount is ${amount}`,
      );
    }
    /**
     * 5. Create transaction (PENDING)
     */

    let transaction;

    try {
      const session = await mongoose.startSession();
      session.startTransaction();

      transaction = await createTransaction(
        {
          fromAccount,
          toAccount,
          amount,
          idempotencyKey,
          status: "PENDING",
        },
        { session },
      );

      console.log(transaction);

      /**
       * 6. Create DEBIT ledger entry
       */

      const debitLedgerEntry = await createLedgerEntry(
        {
          account: fromAccount,
          amount: amount,
          transaction: transaction._id,
          type: "DEBIT",
        },
        { session },
      );

      // This should be removed from the production code it is for testing the API only to mimic the delay
      await (() => {
        return new Promise((resolve) => setTimeout(resolve, 5 * 1000));
      })();

      /**
       * 7. Create CREDIT ledger entry
       */
      const creditLedgerEntry = await createLedgerEntry(
        {
          account: toAccount,
          amount: amount,
          transaction: transaction._id,
          type: "CREDIT",
        },
        { session },
      );

      /**
       * 8. Mark transaction COMPLETED
       */

      await updateTransaction(
        {
          transactionId: transaction._id,
          status: "COMPLETED",
        },
        { session },
      );

      /**
       * 9. Commit MongoDB session
       */
      await session.commitTransaction();
      session.endSession();

      /**
       * 10. Send email notification
       */

      await sendTransactionEmail(user.email, user.name, amount, toAccount);

      return res
        .status(200)
        .json(new ApiResponse(200, "Transaction Completed", transaction));
    } catch (error) {
      console.log(error);
      await session.abortTransaction();
      session.endSession();
      return res
        .status(500)
        .json(
          new ApiResponse(
            500,
            error.message ||
              "Transaction is Pending due to some issue, please retry after sometime",
          ),
        );
    }
  },
);

export const createInitialFundsTransactionController = asyncHandler(
  async (req, res, next) => {
    const systemUser = req.user;

    const { toAccount, amount, idempotencyKey } = req.body;

    if (!toAccount || !amount || !idempotencyKey) {
      throw new ApiError(
        400,
        "toAccount, amount and idempotencyKey are required",
      );
    }
    const toUserAccount = await getUserAccountByUserId({ userId: toAccount });

    if (!toUserAccount) {
      throw new ApiError(400, "Invalid toAccount");
    }
    const fromSystemAccount = await getUserAccountByUserId({
      userId: systemUser._id,
    });

    if (!fromSystemAccount) {
      throw new ApiError(400, "System user account not found");
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    let transaction;

    try {
      transaction = (
        await createTransaction(
          {
            fromAccount: fromSystemAccount,
            toAccount: toUserAccount,
            amount,
            idempotencyKey,
            status: "PENDING",
          },
          { session },
        )
      )[0];
      console.log("tranasction", transaction);

      const debitLedgerEntry = await createLedgerEntry(
        {
          account: fromSystemAccount,
          amount,
          transaction: transaction._id,
          type: "DEBIT",
        },
        { session },
      );

      const creditLedgerEntry = await createLedgerEntry(
        {
          account: toUserAccount,
          amount,
          transaction: transaction._id,
          type: "CREDIT",
        },
        { session },
      );

      const transactionResult = await updateTransaction(
        {
          transactionId: transaction._id,
          status: "COMPLETED",
        },
        { session },
      );

      await session.commitTransaction();
      session.endSession();

      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            "Intial FUNDS transaction has been completed successfully",
            transactionResult,
          ),
        );
    } catch (error) {
      console.log(error);
      await session.abortTransaction();
      session.endSession();
      return res
        .status(500)
        .json(
          new ApiResponse(
            500,
            error.message ||
              "Transaction is Pending due to some issue, please retry after sometime",
          ),
        );
    }
  },
);
