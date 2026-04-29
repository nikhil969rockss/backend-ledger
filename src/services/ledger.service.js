import ledgerModel from "../models/ledger.model.js";

export const createLedgerEntry = async (
  { account, amount, transaction, type },
  { session },
) => {
  const ledgerEntry = await ledgerModel.create(
    [
      {
        account,
        amount,
        transaction,
        type,
      },
    ],
    { session },
  );
  return ledgerEntry[0];
};
