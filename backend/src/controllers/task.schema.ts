import z from "zod";

export const idSchema = z.string().length(24);
export const taskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(255),
  assignedTo: idSchema,
  createdBy: idSchema,
});

export const updateTaskSchema = z.object({
  status: z.enum(["todo", "in_progress", "done"]).optional(),
});
