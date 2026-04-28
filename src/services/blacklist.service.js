import tokenBlackListModel from "../models/blackList.model.js";

export const findBlacklistedToken = async (token) => {
  if (!token) throw new Error("Token is required to check blacklist");
  return await tokenBlackListModel.findOne({ token });
};

export const addTokenToBlackList = async (token) => {
  if (!token) throw new Error("Token is required to add to blacklist");
  return await tokenBlackListModel.create({ token });
};
