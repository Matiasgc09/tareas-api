export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Tareas API",
    version: "1.0.0",
    description: "API CRUD de tareas (Node.js + Express + Prisma + SQLite)"
  },
  servers: [{ url: "http://localhost:3000", description: "Local" }],
  tags: [{ name: "Health" }, { name: "Tasks" }],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Ping de salud",
        responses: {
          "200": {
            description: "OK",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { ok: { type: "boolean" }, ts: { type: "number" } }
                }
              }
            }
          }
        }
      }
    },
    "/api/tasks": {
      get: {
        tags: ["Tasks"],
        summary: "Listar tareas",
        responses: {
          "200": {
            description: "Lista",
            content: {
              "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Task" } } }
            }
          }
        }
      },
      post: {
        tags: ["Tasks"],
        summary: "Crear tarea",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/TaskCreate" } } }
        },
        responses: {
          "201": { description: "Creada", content: { "application/json": { schema: { $ref: "#/components/schemas/Task" } } } },
          "400": { $ref: "#/components/responses/BadRequest" }
        }
      }
    },
    "/api/tasks/{id}": {
      get: {
        tags: ["Tasks"],
        summary: "Obtener por id",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
        responses: {
          "200": { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/Task" } } } },
          "404": { $ref: "#/components/responses/NotFound" }
        }
      },
      patch: {
        tags: ["Tasks"],
        summary: "Actualizar parcialmente",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/TaskUpdate" } } }
        },
        responses: {
          "200": { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/Task" } } } },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" }
        }
      },
      delete: {
        tags: ["Tasks"],
        summary: "Borrar por id",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
        responses: { "204": { description: "Eliminada" }, "404": { $ref: "#/components/responses/NotFound" } }
      }
    }
  },
  components: {
    schemas: {
      Task: {
        type: "object",
        properties: {
          id: { type: "integer" },
          title: { type: "string" },
          description: { type: "string", nullable: true },
          done: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        },
        required: ["id", "title", "done", "createdAt", "updatedAt"]
      },
      TaskCreate: {
        type: "object",
        properties: { title: { type: "string", minLength: 1 }, description: { type: "string" } },
        required: ["title"]
      },
      TaskUpdate: {
        type: "object",
        properties: { title: { type: "string" }, description: { type: "string" }, done: { type: "boolean" } },
        additionalProperties: false
      }
    },
    responses: {
      BadRequest: {
        description: "Solicitud inválida",
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                errors: {
                  type: "array",
                  items: { type: "object", properties: { path: { type: "string" }, message: { type: "string" }, code: { type: "string" } } }
                }
              }
            }
          }
        }
      },
      NotFound: {
        description: "No encontrada",
        content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } }
      }
    }
  }
} as const;
