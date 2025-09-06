import { Router, Request, Response } from "express";
import { prisma } from "../prisma.js";
import { z } from "zod";
import { createTaskSchema, updateTaskSchema } from "../schemas/task.schema.js";

const router = Router();

// Validador para :id (entero positivo, convierte desde string)
const idParamSchema = z.object({
  id: z.coerce.number().int().positive()
});

// Helper: formatea issues de Zod a un arreglo simple {path, message}
const zodIssues = (issues: z.ZodIssue[]) =>
  issues.map(i => ({ path: i.path.join("."), message: i.message, code: i.code }));

// Listar
router.get("/", async (_req: Request, res: Response) => {
  const tasks = await prisma.task.findMany({ orderBy: { id: "desc" } });
  return res.json(tasks);
});

// Obtener por id
router.get("/:id", async (req: Request, res: Response) => {
  const idParsed = idParamSchema.safeParse(req.params);
  if (!idParsed.success) {
    return res.status(400).json({ errors: zodIssues(idParsed.error.issues) });
  }
  const { id } = idParsed.data;

  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) return res.status(404).json({ message: "No encontrada" });
  return res.json(task);
});

// Crear
router.post("/", async (req: Request, res: Response) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    // ⛔️ reemplazo de flatten(): usamos issues
    return res.status(400).json({ errors: zodIssues(parsed.error.issues) });
  }

  const created = await prisma.task.create({ data: parsed.data });
  return res.status(201).json(created);
});

// Actualizar
router.patch("/:id", async (req: Request, res: Response) => {
  const idParsed = idParamSchema.safeParse(req.params);
  if (!idParsed.success) {
    return res.status(400).json({ errors: zodIssues(idParsed.error.issues) });
  }
  const { id } = idParsed.data;

  const bodyParsed = updateTaskSchema.safeParse(req.body);
  if (!bodyParsed.success) {
    return res.status(400).json({ errors: zodIssues(bodyParsed.error.issues) });
  }

  try {
    const updated = await prisma.task.update({ where: { id }, data: bodyParsed.data });
    return res.json(updated);
  } catch (err) {
    // Prisma lanza si no existe el registro
    return res.status(404).json({ message: "No encontrada" });
  }
});

// Borrar
router.delete("/:id", async (req: Request, res: Response) => {
  const idParsed = idParamSchema.safeParse(req.params);
  if (!idParsed.success) {
    return res.status(400).json({ errors: zodIssues(idParsed.error.issues) });
  }
  const { id } = idParsed.data;

  try {
    await prisma.task.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return res.status(404).json({ message: "No encontrada" });
  }
});

export default router;
