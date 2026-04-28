import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import tokenBlackListModel from "../models/blackList.model.js";
import asyncHandler from "../lib/asyncHandler.js";
import ApiError from "../lib/ApiError.js";
import { verifyToken } from "../lib/token.js";
import { getSystemUser, getUserByEmailOrID } from "../services/user.service.js";
import { findBlacklistedToken } from "../services/blacklist.service.js";

export const authMiddleware = asyncHandler(async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    throw new ApiError(401, "Unauthorized access, token is missing");
  }
  const isBlacklisted = await findBlacklistedToken(token);

  if (isBlacklisted) {
    throw new ApiError(401, "Unauthorized access, token is invalid");
  }
  const decoded = verifyToken(token);

  const user = await getUserByEmailOrID({ id: decoded.userId });
  req.user = user;
  next();
});

export const authSystemUserMiddleware = asyncHandler(async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    throw new ApiError(401, "Unauthorized access, token is missing");
  }
  const isBlacklisted = await findBlacklistedToken(token);

  if (isBlacklisted) {
    throw new ApiError(401, "Unauthorized access, token is invalid");
  }

  const decoded = verifyToken(token);

  const user = await getSystemUser(decoded.userId);

  if (!user.systemUser) {
    return new ApiError(403, "Forbidden access, not a system user");
  }

  req.user = user;
  next();
});
