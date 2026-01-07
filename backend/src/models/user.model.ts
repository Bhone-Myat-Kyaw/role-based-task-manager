import mongoose from "mongoose";
import { boolean } from "zod";
import { comparePasswordValue, hashPassword } from "../utils/bcrypt.js";
import type Role from "../constants/role.js";

export interface UserDocument extends mongoose.Document {
  email: string;
  password: string;
  role: Role;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(value: string): Promise<boolean>;
  omitPassword(): Pick<
    UserDocument,
    "_id" | "email" | "verified" | "createdAt" | "updatedAt"
  >;
}

const userSchema = new mongoose.Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String },
    verified: { type: Boolean, required: true, default: false },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return;
  }

  console.log("Original Password before hashing=", this.password);
  this.password = await hashPassword(this.password, 8);
  console.log("Hased Password after hashing=", this.password);
  return;
});

userSchema.methods.comparePassword = async function (value: string) {
  console.log("Input password=", value);
  console.log("Hashed Password=", this.password);
  return comparePasswordValue(value, this.password);
};

userSchema.methods.omitPassword = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

const UserModel = mongoose.model("User", userSchema);

export default UserModel;
