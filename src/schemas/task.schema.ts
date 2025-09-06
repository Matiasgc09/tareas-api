import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(1, "title es requerido"),
  description: z.string().optional()
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  done: z.boolean().optional()
});
