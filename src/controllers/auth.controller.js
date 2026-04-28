import ApiError from "../lib/ApiError.js";
import ApiResponse from "../lib/ApiResponse.js";
import asyncHandler from "../lib/asyncHandler.js";
import { createToken } from "../lib/token.js";
import { createUser, getUserByEmailOrID } from "../services/user.service.js";
import { sendRegistrationEmail } from "../services/email.service.js";
import { addTokenToBlackList } from "../services/blacklist.service.js";

/**
 * - user register controller
 * - POST /api/auth/register
 */

export const userRegisterController = asyncHandler(async (req, res, next) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    throw new ApiError(400, "Email, password and name are required");
  }
  const isUserAlreadyExists = await getUserByEmailOrID({ email });

  if (isUserAlreadyExists) {
    throw new ApiError(400, "User already exists with this email");
  }

  const user = await createUser({ email, name, password });

  const token = createToken(user);

  res.cookie("token", token);

  const response = {
    user,
    token,
  };

  res
    .status(201)
    .json(new ApiResponse(201, "user registered successfully", response));

  await sendRegistrationEmail(user.email, user.name);
});

/**
 * - User Login Controller
 * - POST /api/auth/login
 */

export const userLoginController = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }
  const registeredUser = await getUserByEmailOrID({ email }, true);

  if (!registeredUser) {
    throw new ApiError(401, "Email or password is INVALID");
  }
  const isPasswordValid = await registeredUser.comparePassword(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Email or password is INVALID");
  }
  const token = createToken(registeredUser);

  res.cookie("token", token);

  const response = {
    user: registeredUser,
    token,
  };
  return res
    .status(200)
    .json(new ApiResponse(200, "user logged in successfully", response));
});

/**
 * - User Logout Controller
 * - POST /api/auth/logout
 */

export const userLogoutController = asyncHandler(async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res
      .status(200)
      .json(new ApiResponse(200, "User logged out successfully"));
  }

  await addTokenToBlackList(token);
  res.clearCookie("token");

  return res
    .status(200)
    .json(new ApiResponse(200, "User logged out successfully"));
});
