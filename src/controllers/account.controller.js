import ApiError from "../lib/ApiError.js";
import ApiResponse from "../lib/ApiResponse.js";
import asyncHandler from "../lib/asyncHandler.js";
import {
  createAccount,
  getAllAccounts,
  getUserAccountByUserIdAndAccountId,
} from "../services/account.service.js";

export const createAccountController = asyncHandler(async (req, res, next) => {
  const user = req.user;
  console.log(user);
  const account = await createAccount(user._id);

  return res
    .status(201)
    .json(new ApiResponse(201, "Account created successfully", account));
});

export const getUserAccountsController = asyncHandler(
  async (req, res, next) => {
    const user = req.user;
    const accounts = await getAllAccounts(user._id);
    return res.status(200).json(
      new ApiResponse(200, "Accounts retrieved successfully", {
        accounts,
        totalAccounts: accounts.length,
      }),
    );
  },
);

export const getAccountBalanceController = asyncHandler(
  async (req, res, next) => {
    const { accountId } = req.params;
    const account = await getUserAccountByUserIdAndAccountId({
      accountId,
      userId: req.user._id,
    });

    if (!account) {
      throw new ApiError(404, "Account not found");
    }

    const balance = await account.getBalance();
    const response = {
      accontId: account._id,
      balance,
    };

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Account balance retrieved successfully",
          response,
        ),
      );
  },
);
