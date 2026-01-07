import { BAD_REQUEST } from "../constants/http.js";
import Role from "../constants/role.js";
import UserModel from "../models/user.model.js";
import appAssert from "../utils/appAssert.js";

export const getUsers = async () => {
  const users = await UserModel.find({}).select("-password");
  appAssert(users, BAD_REQUEST, "Errors Occur in admin fetching users");
  // const usersWithoutPassword = users.map((user) => user.omitPassword());

  // return usersWithoutPassword;
  return users;
};

type UpdatingRoleParams = {
  userId: string;
  role: string;
};

export const updateRole = async ({ userId, role }: UpdatingRoleParams) => {
  const user = await UserModel.findByIdAndUpdate(
    {
      _id: userId,
    },
    {
      role,
    },
    {
      new: true,
    }
  );
  return user;
};
