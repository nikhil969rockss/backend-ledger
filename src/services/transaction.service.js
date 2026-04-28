import transactionModel from "../models/transaction.model.js";

export const getTransaction = async ({ idempotencyKey }) => {
  return transactionModel.findOne({ idempotencyKey });
};

export const createTransaction = async (
  { fromAccount, toAccount, amount, idempotencyKey, status = "PENDING" },
  { session },
) => {
  return transactionModel.create(
    [
      {
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status,
      },
    ],
    { session },
  );
};

export const updateTransaction = async (
  { transactionId, status },
  { session },
) => {
  return transactionModel.findOneAndUpdate(
    { _id: transactionId },
    { status },
    { session },
  );
};
