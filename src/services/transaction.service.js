import transactionModel from "../models/transaction.model.js";

export const getTransaction = async ({ idempotencyKey }) => {
  return await transactionModel.findOne({ idempotencyKey });
};

export const createTransaction = async (
  { fromAccount, toAccount, amount, idempotencyKey, status = "PENDING" },
  { session },
) => {
  const transaction = await transactionModel.create(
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

  return transaction[0];
};

export const updateTransaction = async (
  { transactionId, status },
  { session },
) => {
  return await transactionModel.findOneAndUpdate(
    { _id: transactionId },
    { status },
    { session, new: true },
  );
};
