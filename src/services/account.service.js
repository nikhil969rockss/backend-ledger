import accountModel from "../models/account.model.js";

export const createAccount = async (id) => {
  if (!id) throw new Error("User id is required");
  return await accountModel.create({ user: id });
};

export const getAllAccounts = async (id) => {
  if (!id) throw new Error("User id is required");
  return await accountModel.find({ user: id });
};

export const getUserAccountByUserIdAndAccountId = async ({
  accountId,
  userId,
}) => {
  if (!accountId || !userId)
    throw new Error("Account id and user id are required");

  return await accountModel.findOne({
    _id: accountId,
    user: userId,
  });
};

export const getUserAccountByUserId = async ({ userId, id }) => {
  return await accountModel.findOne({
    $or: [{ user: userId }, { _id: id }],
  });
};
