import { success } from "zod";
import { BAD_REQUEST, OK } from "../constants/http.js";
import { getUsers, updateRole } from "../services/admin.service.js";
import appAssert from "../utils/appAssert.js";
import catchError from "../utils/catchError.js";
import { roleSchema, updateUserSchema } from "./admin.schema.js";

export const getUsersController = catchError(async (req, res) => {
  const users = await getUsers();

  res.status(OK).json({
    success: true,
    message: "Users are fetched successfully.",
    users,
  });
});

export const updateUserRoleController = catchError(async (req, res) => {
  console.log("params=", req.params);
  const { userId, role } = req.params;
  console.log("userId=", userId);

  const validRequest = updateUserSchema.parse({ userId, role });
  appAssert(
    userId && role,
    BAD_REQUEST,
    "User id and role are required to edit role"
  );
  const updatedUser = await updateRole(validRequest);

  res.status(OK).json({
    success: true,
    message: "User's role has been updated successfully",
    user: updatedUser,
  });
});
