import { Router } from "express";
import {
  createTaskController,
  getMyTaskController,
  updateMyTaskController,
} from "../controllers/task.controller.js";

const taskRoutes = Router();

taskRoutes.post("/create", createTaskController);
taskRoutes.get("/me", getMyTaskController);
taskRoutes.patch("/:id", updateMyTaskController);

export default taskRoutes;
