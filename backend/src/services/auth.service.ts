import { string } from "zod";
import {
  BAD_REQUEST,
  INTERNAL_SERVER_ERROR,
  NOT_FOUND,
  TOO_MANY_REQUESTS,
  UNAUTHORIZED,
} from "../constants/http.js";
import UserModel from "../models/user.model.js";
import VerificationCodeModel from "../models/verification.model.js";
import appAssert from "../utils/appAssert.js";
import {
  fiveMinutesAgo,
  ONE_DAY_MS,
  oneHourFromNow,
  oneYearFromNow,
  thirtyDaysFromNow,
} from "../utils/date.js";
import VerificationCodeType from "../constants/verificationCodeType.js";
import SessionModel from "../models/session.model.js";
import jwt from "jsonwebtoken";
import {
  APP_ORIGIN,
  JWT_REFRESH_SECRET,
  JWT_SECRET,
} from "../constants/env.js";
import {
  accessTokenSignOptions,
  refreshTokenSignOptions,
  signToken,
  verifyToken,
  type AccessTokenPayload,
  type RefreshTokenPayload,
} from "../utils/jwt.js";
import notFound from "../middlewares/notFound.js";
import sendMail from "../utils/sendEmail.js";
import {
  getPasswordResetTemplate,
  getVerifyEmailTemplate,
} from "../utils/emailTemplates.js";
import { hashPassword } from "../utils/bcrypt.js";
import Role from "../constants/role.js";
import { passwordSchema } from "../controllers/auth.schema.js";

type CreateAccoutParams = {
  email: string;
  password: string;
  userAgent?: string | undefined;
};

export const createAccount = async (accountData: CreateAccoutParams) => {
  // validate user exist or not

  const existingUser = await UserModel.exists({
    email: accountData.email,
  });

  appAssert(!existingUser, BAD_REQUEST, "User already exist");

  const countUser = await UserModel.countDocuments({});
  const role = countUser === 0 ? Role.Manager : Role.User;

  // if no valid user, create one
  const user = await UserModel.create({
    email: accountData.email,
    password: accountData.password,
    role,
  });

  const userId = user._id;
  // create verification for sending verified email
  const verificationCode = await VerificationCodeModel.create({
    userId,
    type: VerificationCodeType.EmailVerification,
    expiresAt: oneYearFromNow(),
  });
  // send verification email
  const url = `${APP_ORIGIN}/email/verify/${verificationCode._id}`;

  const { error } = await sendMail({
    to: user.email,
    ...getVerifyEmailTemplate(url),
  });
  console.log("Error from sendMail: ", error);
  // create session
  const session = await SessionModel.create({
    userId,
    userAgent: accountData.userAgent,
  });

  console.log("create account service went well");

  // sign tokens
  //   const accessToken = jwt.sign(
  //     {
  //       userId,
  //       sessionId: session._id,
  //     },
  //     secret,
  //     {
  //       expiresIn: "1h",
  //     }
  //   );
  const accessTokenPayLoad: AccessTokenPayload = {
    userId,
    role: user.role,
    sessionId: session._id,
  };
  // console.log(
  //   "accessToken payload from createAccount service = ",
  //   accessTokenPayLoad
  // );
  const accessToken = signToken(accessTokenPayLoad, accessTokenSignOptions);

  const refreshTokenPayload: RefreshTokenPayload = {
    sessionId: session._id,
  };

  const refreshToken = signToken(refreshTokenPayload, refreshTokenSignOptions);

  return {
    user: user.omitPassword(),
    accessToken,
    refreshToken,
  };
};

type LoginAccountParams = {
  email: string;
  password: string;
  userAgent?: string | undefined;
};

export const loginUser = async (accountData: LoginAccountParams) => {
  const user = await UserModel.findOne({
    email: accountData.email,
  });
  appAssert(user, NOT_FOUND, "User not found");

  const isValidUser = await user.comparePassword(accountData.password);
  // console.log("Input password=", accountData.password);
  console.log("isValidUser=", isValidUser);
  appAssert(isValidUser, UNAUTHORIZED, "Invalid Password");

  // create a session
  const session = await SessionModel.create({
    userId: user._id,
    userAgent: accountData.userAgent,
  });

  // sign tokens
  const accessToken = signToken({
    userId: user._id,
    role: user.role,
    sessionId: session._id,
  });
  const refreshToken = signToken(
    { sessionId: session._id },
    refreshTokenSignOptions
  );

  return {
    user: user.omitPassword(),
    accessToken,
    refreshToken,
  };
};

export const refreshUserAccessToken = async (refreshToken: string) => {
  // validate refresh token
  const { payload } = verifyToken<RefreshTokenPayload>(refreshToken, {
    secret: JWT_REFRESH_SECRET,
  });
  appAssert(payload, UNAUTHORIZED, "Unauthorized! No refresh token");

  // refreshToken payload => sessionId
  const currentSession = await SessionModel.findById(payload.sessionId);
  const now = Date.now();
  appAssert(
    currentSession && currentSession.expiresAt.getTime() > now,
    NOT_FOUND,
    "Session expired"
  );

  // if exist, check if it's going to be expired in 24 hours
  const sessionNeedsRefresh =
    currentSession.expiresAt.getTime() - now < ONE_DAY_MS;
  if (sessionNeedsRefresh) {
    currentSession.expiresAt = thirtyDaysFromNow();
    // don't forget to save
    await currentSession.save(); // interact with database = await
  }

  // console.log("sessionId from payload: ", payload.sessionId);
  // console.log("sessionId from db: ", currentSession._id);

  const newRefreshToken = sessionNeedsRefresh
    ? signToken({ sessionId: payload.sessionId }, refreshTokenSignOptions)
    : undefined;

  const user = await UserModel.findById(currentSession.userId);

  const accessToken = signToken({
    userId: currentSession.userId,
    role: user?.role,
    sessionId: currentSession._id,
  });

  return {
    newRefreshToken,
    accessToken,
  };
};

export const verifyEmail = async (validCodeId: string) => {
  const verificationCode = await VerificationCodeModel.findOne({
    _id: validCodeId,
    type: VerificationCodeType.EmailVerification,
    expiresAt: { $gt: new Date() },
  });
  appAssert(
    verificationCode,
    NOT_FOUND,
    "Invalid or expired validation code. verification code not found"
  );

  const user = await UserModel.findByIdAndUpdate(
    verificationCode.userId,
    {
      verified: true,
    },
    { new: true }
  );
  appAssert(user, INTERNAL_SERVER_ERROR, "Failed to verify email");

  await verificationCode.deleteOne();

  return {
    user: user.omitPassword(),
  };
};

export const sendPasswordResetEmail = async (email: string) => {
  const user = await UserModel.findOne({
    email,
  });
  appAssert(user, NOT_FOUND, "User not found");

  // rate limiting (2 password reset req / 5 min)
  const fiveMinAgo = fiveMinutesAgo();
  const count = await VerificationCodeModel.countDocuments({
    userId: user._id,
    type: VerificationCodeType.PasswordReset,
    createdAt: { $gt: fiveMinAgo },
  });

  appAssert(
    count <= 1,
    TOO_MANY_REQUESTS,
    "Too many request, please try again later."
  );

  // set expiration after 1 hour for verification code
  const expiresAt = oneHourFromNow();
  // create a verification code document with above expiresAt
  const verificationCode = await VerificationCodeModel.create({
    userId: user._id,
    type: VerificationCodeType.PasswordReset,
    expiresAt,
  });

  // send reset password email
  // we'll go with url query
  const url = `${APP_ORIGIN}/password/reset?code=${verificationCode._id}`;
  const { data, error } = await sendMail({
    to: user.email,
    ...getPasswordResetTemplate(url),
  });

  // if there is no data from resent built-in fn
  appAssert(
    data?.id,
    INTERNAL_SERVER_ERROR,
    `${error?.name} - ${error?.message}`
  );

  return {
    url,
    emailId: data.id,
  };
};

type ResetPasswordParams = {
  verificationCode: string;
  password: string;
};

export const resetPassword = async ({
  verificationCode,
  password,
}: ResetPasswordParams) => {
  const validCode = await VerificationCodeModel.findOne({
    _id: verificationCode,
    type: VerificationCodeType.PasswordReset,
    expiresAt: { $gt: new Date() },
  });

  appAssert(validCode, NOT_FOUND, "Invalid or expired verification code");

  const updatedUser = await UserModel.findByIdAndUpdate(validCode.userId, {
    password: await hashPassword(password),
  });
  appAssert(updatedUser, INTERNAL_SERVER_ERROR, "Failed to reset password");

  await validCode.deleteOne();

  // delete all session so, user has to login again in every device
  await SessionModel.deleteMany({ userId: updatedUser._id });

  return {
    user: updatedUser.omitPassword(),
  };
};
