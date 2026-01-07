import type mongoose from "mongoose";
import TaskModel from "../models/task.model.js";
import appAssert from "../utils/appAssert.js";
import { NOT_FOUND } from "../constants/http.js";
import type Role from "../constants/role.js";
import type TaskStatus from "../constants/taskStatus.js";

type CreateTaskParams = {
  title: string;
  description: string;
  assignedTo: string;
  createdBy: string;
};

export const createTask = async ({
  title,
  description,
  assignedTo,
  createdBy,
}: CreateTaskParams) => {
  const task = await TaskModel.create({
    title,
    description,
    assignedTo,
    createdBy,
  });

  return task;
};

export const getMyTasks = async (userId: string) => {
  const tasks = await TaskModel.find({
    assignedTo: userId,
  });

  appAssert(tasks.length !== 0, NOT_FOUND, "Task not found");

  return tasks;
};

type UpdateTaskParams = {
  role: Role;
  userId: string;
  taskId: string;
  updatedStatus: TaskStatus;
  title?: string;
  description?: string;
};

export const updateTask = async ({
  role,
  userId,
  taskId,
  updatedStatus,
}: UpdateTaskParams) => {
  const task = await TaskModel.findByIdAndUpdate(
    taskId,
    {
      status: updatedStatus,
    },
    { new: true }
  );
  appAssert(task, NOT_FOUND, "Failed to updated task. Check your task id.");

  return task;
};
