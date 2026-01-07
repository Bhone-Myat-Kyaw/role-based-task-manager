import { Router } from "express";
import {
  getUsersController,
  updateUserRoleController,
} from "../controllers/admin.controller.js";

const adminRoutes = Router();

// prefix: /admin

adminRoutes.get("/users", getUsersController);
adminRoutes.patch("/:userId/:role", updateUserRoleController);

export default adminRoutes;
