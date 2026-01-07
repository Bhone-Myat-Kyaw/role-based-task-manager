import { OK } from "../constants/http.js";
import UserModel from "../models/user.model.js";
import appAssert from "../utils/appAssert.js";
import catchError from "../utils/catchError.js";

export const getUserController = catchError(async (req, res) => {
  const userId = req.user.id;
  const user = await UserModel.findById(userId);
  appAssert(user, 404, "User not found");
  return res.status(OK).json({
    success: true,
    message: "User is fetched successfully",
    user: user.omitPassword(),
  });
});
