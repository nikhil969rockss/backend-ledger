import ApiError from "../lib/ApiError.js";

/**
 * @description Global error handling middleware for the application. It catches all errors thrown in the application and sends a structured response to the client.
 * @param {import('express').ErrorRequestHandler} err
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 *
 * @returns
 */
const gloablErrorMiddleware = (err, req, res, next) => {
  let error = err;

  console.log(err);

  if (!(error instanceof ApiError)) {
    error.statusCode = error.code ?? error.statusCode ?? 500;

    error = new ApiError(
      error.statusCode,
      error.message || "Internal Server Error",
      error.stack,
      error.errors,
    );
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    errors: error.errors,
  };

  return res.status(error.statusCode).json(response);
};

export default gloablErrorMiddleware;
