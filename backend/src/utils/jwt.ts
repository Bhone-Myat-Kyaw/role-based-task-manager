import jwt, { type SignOptions, type VerifyOptions } from "jsonwebtoken";
import type { SessionDocument } from "../models/session.model.js";
import type { UserDocument } from "../models/user.model.js";
import { JWT_REFRESH_SECRET, JWT_SECRET } from "../constants/env.js";
import Audience from "../constants/audience.js";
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

export type AccessTokenPayload = {
  userId: UserDocument["_id"];
  role: UserDocument["role"];
  sessionId: SessionDocument["_id"];
};
export type RefreshTokenPayload = {
  sessionId: SessionDocument["_id"];
};

type SignOptionsAndSecret = SignOptions & {
  secret: string;
};

const defaults: SignOptions = {
  audience: [Audience.User],
};
const verifyDefaults: VerifyOptions = {
  audience: [Audience.User],
};

export const accessTokenSignOptions: SignOptionsAndSecret = {
  expiresIn: "15m",
  secret: JWT_SECRET,
};

export const refreshTokenSignOptions: SignOptionsAndSecret = {
  expiresIn: "30d",
  secret: JWT_REFRESH_SECRET,
};

export const signToken = (
  payload: AccessTokenPayload | RefreshTokenPayload,
  options?: SignOptionsAndSecret
) => {
  // console.log("AccessTokenPayload parameter in signToken=", payload);
  const { secret, ...signOpts } = options || accessTokenSignOptions;
  const token = jwt.sign(payload, secret, {
    ...defaults,
    ...signOpts,
  });

  return token;
};

// export const verifyToken = <TPayLoad extends object = AccessTokenPayload>(
//   token: string,
//   options?: VerifyOptions & {
//     secret?: string;
//   }
// ) => {
//   const { secret = JWT_SECRET, ...verifyOpts } = options || {};
//   try {
//     const payload = jwt.verify(token, secret, {
//       ...defaults,
//       ...verifyOpts,
//     }) as TPayLoad;
//     return { payload };
//   } catch (error: any) {
//     return error;
//   }
// };

export const verifyToken = <TPayload extends object = AccessTokenPayload>(
  token: string,
  options?: VerifyOptions & {
    secret?: string;
  }
) => {
  // destructure secret and spread other properties of VerifyOptions
  const { secret = JWT_SECRET, ...verifyOpts } = options || {};

  try {
    const payload = jwt.verify(token, secret, {
      ...verifyDefaults,
      ...verifyOpts,
    }) as TPayload;
    return {
      payload,
    };
  } catch (error: any) {
    return {
      error: error.message,
    };
  }
};
