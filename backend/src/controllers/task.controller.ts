import { success } from "zod";
import { BAD_REQUEST, FORBIDDEN, OK, UNAUTHORIZED } from "../constants/http.js";
import Role from "../constants/role.js";
import {
  createTask,
  getMyTasks,
  updateTask,
} from "../services/task.service.js";
import appAssert from "../utils/appAssert.js";
import catchError from "../utils/catchError.js";
import { idSchema, taskSchema, updateTaskSchema } from "./task.schema.js";
import TaskModel from "../models/task.model.js";
import type TaskStatus from "../constants/taskStatus.js";

export const createTaskController = catchError(async (req, res) => {
  const managerId = req.user.id;
  const role = req.user.role;
  console.log("role=", role);
  appAssert(
    role == Role.Manager,
    UNAUTHORIZED,
    `${role} is not an allowed user role`
  );

  // get the task infos from req body
  const { title, description, assignedTo } = req.body;
  appAssert(
    title || description || assignedTo,
    BAD_REQUEST,
    "Fill all the required fields"
  );

  const validRequest = taskSchema.parse({
    title,
    description,
    assignedTo,
    createdBy: managerId,
  });

  const task = await createTask(validRequest);

  return res.status(200).json({
    success: true,
    message: "Task created successfully",
    data: task,
  });
});

export const getMyTaskController = catchError(async (req, res) => {
  const userId = req.user.id;
  const validUserId = idSchema.parse(userId);
  const tasks = await getMyTasks(validUserId);

  return res.status(OK).json({
    success: true,
    message: "Tasks fetched successfully",
    tasks,
  });
});

export const updateMyTaskController = catchError(async (req, res) => {
  const role = req.user.role;
  const userId = idSchema.parse(req.user.id);
  const taskId = idSchema.parse(req.params.id);
  const validStatus = updateTaskSchema.safeParse({ status: req.body.status });
  // console.log("updatedStatus=", updatedStatus);
  appAssert(
    validStatus.success,
    BAD_REQUEST,
    `${req.body.status} - Invalid update status`
  );

  const isManagerOrAdmin = role === Role.Manager || role === Role.Admin;
  const isOwner = role === Role.User;
  appAssert(
    isManagerOrAdmin || isOwner,
    FORBIDDEN,
    "Only admin or manager or owner are allowed to update tasks"
  );

  const updatedTask = await updateTask({
    role,
    userId,
    taskId,
    updatedStatus: validStatus.data.status as TaskStatus,
  });

  return res.status(OK).json({
    success: true,
    message: "Task updated successfully",
    data: updatedTask,
  });
});
