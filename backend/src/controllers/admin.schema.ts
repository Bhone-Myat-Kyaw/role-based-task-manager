import z from "zod";
import { idSchema } from "./task.schema.js";

export const roleSchema = z.enum(["admin", "manager", "user"]);
export const updateUserSchema = z.object({
  userId: idSchema,
  role: roleSchema,
});
