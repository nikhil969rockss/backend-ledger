import accountModel from "../models/account.model.js";

export const createAccount = async (id) => {
  if (!id) throw new Error("User id is required");
  return await accountModel.create({ user });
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

export const getUserAccountById = async ({ id }) => {
  return await accountModel.findOne({
    _id: id,
  });
};

export const getUserAccountByUserId = async ({ userId }) => {
  return await accountModel.findOne({
    user: userId,
  });
};
