import { BAD_REQUEST, OK, UNAUTHORIZED } from "../constants/http.js";
import SessionModel from "../models/session.model.js";
import {
  createAccount,
  loginUser,
  refreshUserAccessToken,
  resetPassword,
  sendPasswordResetEmail,
  verifyEmail,
} from "../services/auth.service.js";
import appAssert from "../utils/appAssert.js";
import catchError from "../utils/catchError.js";
import {
  clearAuthCookies,
  getAccessTokenCookieOptions,
  getRefreshTokenCookieOptions,
  setAuthCookies,
} from "../utils/cookies.js";
import { verifyToken } from "../utils/jwt.js";
import {
  emailSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verificationCodeSchema,
} from "./auth.schema.js";
import jwt from "jsonwebtoken";

export const registerController = catchError(async (req, res) => {
  // validate the request
  const userAgent = req.headers["user-agent"];
  const request = registerSchema.parse({
    ...req.body,
    userAgent,
  });

  const { user, accessToken, refreshToken } = await createAccount(request);

  console.log(request);
  // return setAuthCookies({ res, accessToken, refreshToken });

  return res.status(OK).json({
    user,
    accessToken,
    refreshToken,
  });
});

export const loginController = catchError(async (req, res) => {
  const userAgent = req.headers["user-agent"];
  // validate request
  const request = loginSchema.parse({
    ...req.body,
    userAgent,
  });

  // call service
  const { accessToken, refreshToken } = await loginUser(request);

  return setAuthCookies({ res, accessToken, refreshToken }).status(OK).json({
    message: "Login successful",
  });
});

export const logoutController = catchError(async (req, res) => {
  const accessToken = req.cookies.accessToken as string;
  console.log("accessToken: ", accessToken);
  const { payload } = verifyToken(accessToken);
  console.log("payload: ", payload);

  if (payload) {
    await SessionModel.findByIdAndDelete(payload?.sessionId);
  }

  return clearAuthCookies(res).status(OK).json({
    message: "Logout successful",
  });
});

export const refreshController = catchError(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  // console.log("refreshToken from refreshController: ", refreshToken);

  appAssert(refreshToken, UNAUTHORIZED, "No refresh token found");

  const { accessToken, newRefreshToken } = await refreshUserAccessToken(
    refreshToken
  );

  if (newRefreshToken) {
    res.cookie("refreshToken", newRefreshToken, getRefreshTokenCookieOptions());
  }

  return res
    .cookie("accessToken", accessToken, getAccessTokenCookieOptions())
    .status(OK)
    .json({
      message: "Access token refreshed",
    });
});

export const verifyEmailController = catchError(async (req, res) => {
  // validate the validCode from params
  const { code } = req.params;
  const validCode = verificationCodeSchema.parse(code);
  appAssert(
    validCode,
    BAD_REQUEST,
    "Invalid code, request another verify email"
  );
  // call service
  const { user } = await verifyEmail(validCode);

  return res.status(OK).json({
    user,
    message: "Email was successfully verified",
  });
});

export const forgotPasswordController = catchError(async (req, res) => {
  const { email } = req.body;
  const validEmail = emailSchema.parse(email);
  appAssert(email, BAD_REQUEST, "Invalid Email");

  // call service
  const { url, emailId } = await sendPasswordResetEmail(validEmail);

  // return a response
  return res.status(OK).json({
    message: "Password reset email send",
    emailId,
  });
});

export const resetPasswordController = catchError(async (req, res) => {
  // const { verificationCode, password } = req.body;

  const validReset = resetPasswordSchema.parse(req.body);

  appAssert(validReset, BAD_REQUEST, "Check your password");
  await resetPassword(validReset);

  return clearAuthCookies(res).status(OK).json({
    message: "Password was reset successfully",
  });
});
