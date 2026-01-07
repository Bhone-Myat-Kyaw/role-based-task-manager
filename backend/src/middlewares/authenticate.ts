import type { RequestHandler } from "express";
import appAssert from "../utils/appAssert.js";
import AppErrorCode from "../constants/appErrorCode.js";
import { UNAUTHORIZED } from "../constants/http.js";
import { verifyToken } from "../utils/jwt.js";

const authenticate: RequestHandler = (req, res, next) => {
  const accessToken = req.cookies.accessToken as string | undefined;

  appAssert(
    accessToken,
    UNAUTHORIZED,
    "Not authorized"
    // AppErrorCode.InvalidAccessToken
  );

  // if token exists => verify it
  const { payload, error } = verifyToken(accessToken);
  // console.log("error returned from verifyToken fn= ", error);
  appAssert(
    payload,
    UNAUTHORIZED,
    error === "jwt expired" ? "Token expired" : "Invalid token",
    AppErrorCode.InvalidAccessToken
  );

  req.user = {
    id: payload.userId,
    role: payload.role,
  };
  req.sessionId = payload.sessionId;
  next();
};

export default authenticate;
