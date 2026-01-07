import type { ErrorRequestHandler } from "express";
import AppError from "../errors/AppError.js";
import { INTERNAL_SERVER_ERROR } from "../constants/http.js";
import { ZodError } from "zod";

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    const errors = err.issues.map((e) => ({
      path: e.path.join("."),
      message: e.message,
    }));
    return res.status(INTERNAL_SERVER_ERROR).json({
      Origin: err.name,
      error: errors,
    });
  }
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      errorCode: err.errorCode,
    });
  }

  console.log(`PATH: ${req.path}, error: `, err);
  return res.status(INTERNAL_SERVER_ERROR).json({
    message: "Internal Server Error",
  });

  next();
};

export default errorHandler;
