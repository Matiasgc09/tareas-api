import "dotenv/config";
import express from "express";
import tasksRouter from "./routes/tasks.routes.js";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./swagger.js";

import cors from "cors";
import helmet from "helmet";

const app = express();

/** Seguridad base */
app.use(
  helmet({
    contentSecurityPolicy: false, // evita romper Swagger
  })
);
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:4200"],
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

/** Docs */
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.get("/docs.json", (_req, res) => res.json(openApiSpec));

/** Rutas */
app.get("/health", (_req, res) => res.json({ ok: true, ts: Date.now() }));
app.use("/api/tasks", tasksRouter);

/** 404 */
app.use((_req, res) => res.status(404).json({ message: "Ruta no encontrada" }));

/** Handler de errores (opcional, suma para Sonar) */
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Error interno" });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(` API en http://localhost:${PORT} — Docs: /docs`));
