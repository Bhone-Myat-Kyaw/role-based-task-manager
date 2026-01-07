import assert from "node:assert";
import AppError from "../errors/AppError.js";
import type { HttpStatusCode } from "../constants/http.js";
import type AppErrorCode from "../constants/appErrorCode.js";
import type { codec } from "zod";

type AppAssert = (
  condition: any,
  statusCode: HttpStatusCode,
  message: string,
  errorCode?: AppErrorCode
) => asserts condition;

const appAssert: AppAssert = (condition, statusCode, message, errorCode) =>
  assert(condition, new AppError(statusCode, message, errorCode));

export default appAssert;
