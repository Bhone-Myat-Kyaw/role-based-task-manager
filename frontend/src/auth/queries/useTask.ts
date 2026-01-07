import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios";

export type Task = {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  assignedTo: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
};

export type TaskStatus = "todo" | "in_progress" | "done";

const getTasks = async () => {
  const res = await api.get("/task/me");
  return res.tasks;
};

export const useTasks = () => {
  return useQuery({
    queryKey: ["tasks"],
    queryFn: getTasks,
  });
};

type UpdateTaskParams = {
  taskId: string;
  status: "todo" | "in_progress" | "done";
};

const updateTaskStatus = async ({ taskId, status }: UpdateTaskParams) => {
  await api.patch(`/task/${taskId}`, {
    status,
  });
};

export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTaskStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
};
