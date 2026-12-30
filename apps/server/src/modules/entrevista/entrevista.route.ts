import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { match } from "ts-pattern";
import { AppError } from "../../error.js";
import { type AppVariables } from "../../types.js";
import { checkRole } from "../auth/index.js";
import {
  createEntrevistaSchema,
  entrevistaIdParamsSchema,
  updateEntrevistaSchema,
} from "./entrevista.schema.js";
import * as service from "./entrevista.service.js";

export const entrevistaRoutes = new Hono<{ Variables: AppVariables }>()
  .post(
    "/",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("json", createEntrevistaSchema),
    async (c) => {
      const result = await service.createEntrevista(c, c.req.valid("json"));
      if (!result.ok) {
        throw match(result.error)
          .with(
            { type: "entrevista_not_found" },
            () => new AppError(404, "Entrevista não encontrada"),
          )
          .with(
            { type: "responsavel_not_found" },
            () => new AppError(404, "Responsável da entrevista não encontrado"),
          )
          .with(
            { type: "not_authorized" },
            () =>
              new AppError(
                403,
                "Usuário não autorizado",
              ),
          )
          .with(
            { type: "database_error" },
            () => new AppError(500, "Erro ao criar entrevista"),
          )
          .exhaustive();
      }
      return c.json(result.data, 201);
    },
  )
  .get("/", checkRole(["ADMIN", "TEACHER"]), async (c) => {
    const result = await service.getEntrevistas(c);
    if (!result.ok) {
      throw match(result.error)
        .with(
          { type: "entrevista_not_found" },
          () => new AppError(404, "Entrevista não encontrada"),
        )
        .with(
          { type: "responsavel_not_found" },
          () => new AppError(404, "Responsável da entrevista não encontrado"),
        )
        .with(
          { type: "not_authorized" },
          () => new AppError(403, "Usuário não autorizado"),
        )
        .with(
          { type: "database_error" },
          () => new AppError(500, "Erro ao buscar entrevistas"),
        )
        .exhaustive();
    }
    return c.json(result.data);
  })
  .get(
    "/:id",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", entrevistaIdParamsSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const result = await service.getEntrevistaById(c, id);
      if (!result.ok) {
        throw match(result.error)
          .with(
            { type: "responsavel_not_found" },
            () => new AppError(404, "Responsável da entrevista não encontrado"),
          )
          .with(
            { type: "not_authorized" },
            () => new AppError(403, "Usuário não autorizado"),
          )
          .with(
            { type: "entrevista_not_found" },
            () => new AppError(404, "Entrevista não encontrada"),
          )
          .with(
            { type: "database_error" },
            () => new AppError(500, "Erro ao buscar entrevista"),
          )
          .exhaustive();
      }
      return c.json(result.data);
    },
  )
  .patch(
    "/:id",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", entrevistaIdParamsSchema),
    zValidator("json", updateEntrevistaSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const result = await service.updateEntrevista(
        c,
        id,
        c.req.valid("json"),
      );
      if (!result.ok) {
        throw match(result.error)
          .with(
            { type: "entrevista_not_found" },
            () => new AppError(404, "Entrevista não encontrada"),
          )
          .with(
            { type: "not_authorized" },
            () =>
              new AppError(
                403,
                "Usuário não autorizado a editar esta entrevista",
              ),
          )
          .with(
            { type: "responsavel_not_found" },
            () => new AppError(404, "Responsável da entrevista não encontrado"),
          )
          .with(
            { type: "database_error" },
            () => new AppError(500, "Erro ao atualizar entrevista"),
          )
          .exhaustive();
      }
      return c.json(result.data);
    },
  )
  .delete(
    "/:id",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", entrevistaIdParamsSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const result = await service.deleteEntrevista(c, id);
      if (!result.ok) {
        throw match(result.error)
          .with(
            { type: "entrevista_not_found" },
            () => new AppError(404, "Entrevista não encontrada"),
          )
          .with(
            { type: "not_authorized" },
            () =>
              new AppError(
                403,
                "Usuário não autorizado a excluir esta entrevista",
              ),
          )
          .with(
            { type: "responsavel_not_found" },
            () => new AppError(404, "Responsável da entrevista não encontrado"),
          )
          .with(
            { type: "database_error" },
            () => new AppError(500, "Erro ao excluir entrevista"),
          )
          .exhaustive();
      }
      return c.json({ ok: true });
    },
  );
