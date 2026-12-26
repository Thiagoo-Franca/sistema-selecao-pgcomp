import { Hono } from "hono";
import { z } from "zod";
import type { AppVariables } from "../../types.js";
import * as service from "./candidato.service.js";
import { zValidator } from "@hono/zod-validator";
import {
  updateCandidatoDoutoradoSchema,
  updateCandidatoMestradoSchema,
  candidatoPaginationQuerySchema,
} from "./candidato.schema.js";
import {
  uploadCandidatosMestrado,
  uploadCandidatosMestradoSchema,
} from "../importacao/index.js";
import {
  confirmarAuditoriaDoutorado,
  confirmarAuditoriaMestrado,
  updateNotaDoutorado,
  updateNotaDoutoradoSchema,
  updateNotaMestrado,
  updateNotaMestradoSchema,
  updateNotaMestradoEtapaI,
  updateNotaMestradoEtapaISchema,
  updateNotaMestradoEtapaII,
  updateNotaMestradoEtapaIISchema,
  updateNotaDoutoradoEtapaI,
  updateNotaDoutoradoEtapaISchema,
  updateNotaDoutoradoEtapaII,
  updateNotaDoutoradoEtapaIISchema,
  type ConfirmarAuditoriaError,
  type UpdateNotaError,
} from "../nota/index.js";
import { AppError } from "../../error.js";
import { checkRole } from "../auth/index.js";
import { match } from "ts-pattern";
import { uploadCandidatosDoutorado } from "../importacao/importacao.service.js";
import { uploadCandidatosDoutoradoSchema } from "../importacao/importacao.schema.js";

const candidatoIdParamsSchema = z.object({
  id: z.string().uuid(),
});

const erroAvaliacao = (error: UpdateNotaError) =>
  match(error)
    .with({ type: "candidato_not_found" }, () => new AppError(404, "Candidato não encontrado"))
    .with(
      { type: "apenas_avaliador" },
      () => new AppError(403, "Apenas o avaliador do candidato pode salvar a avaliação"),
    )
    .with(
      { type: "etapa_i_pendente" },
      () => new AppError(409, "A Etapa I ainda não foi enviada"),
    )
    .with(
      { type: "etapa_i_reprovada" },
      () => new AppError(409, "O candidato foi reprovado na Etapa I"),
    )
    .with({ type: "database_error" }, () => new AppError(500, "Erro ao salvar a avaliação"))
    .exhaustive();

const erroAuditoria = (error: ConfirmarAuditoriaError) =>
  match(error)
    .with({ type: "candidato_not_found" }, () => new AppError(404, "Candidato não encontrado"))
    .with(
      { type: "apenas_auditor" },
      () => new AppError(403, "Apenas o auditor do candidato pode confirmar a auditoria"),
    )
    .with(
      { type: "avaliacao_pendente" },
      () => new AppError(409, "A auditoria só pode ser confirmada depois que a avaliação for concluída"),
    )
    .with(
      { type: "auditoria_ja_confirmada" },
      () => new AppError(409, "A auditoria deste candidato já foi confirmada"),
    )
    .with(
      { type: "auditor_e_avaliador" },
      () => new AppError(409, "Quem avaliou o candidato não pode confirmar a auditoria"),
    )
    .with({ type: "database_error" }, () => new AppError(500, "Erro ao confirmar a auditoria"))
    .exhaustive();

export const candidatoRoutes = new Hono<{ Variables: AppVariables }>()
  // GETS
  .get("/", checkRole(["ADMIN", "TEACHER"]), zValidator("query", candidatoPaginationQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await service.getAllCandidatos(c, query);
    if (!result.ok) {
      throw match(result.error)
        .with(
          { type: "database_error" },
          () => new AppError(500, "Erro ao buscar candidatos"),
        )
        .exhaustive();
    }
    return c.json(result.data);
  })

  .get("/mestrado", checkRole(["ADMIN", "TEACHER"]), zValidator("query", candidatoPaginationQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await service.getAllCandidatosMestrado(c, query);
    if (!result.ok) {
      throw match(result.error)
        .with(
          { type: "database_error" },
          () => new AppError(500, "Erro ao buscar candidatos de mestrado"),
        )
        .exhaustive();
    }
    return c.json(result.data);
  })

  .get("/doutorado", checkRole(["ADMIN", "TEACHER"]), zValidator("query", candidatoPaginationQuerySchema), async (c) => {
    const query = c.req.valid("query");
    const result = await service.getAllCandidatosDoutorado(c, query);
    if (!result.ok) {
      throw match(result.error)
        .with(
          { type: "database_error" },
          () => new AppError(500, "Erro ao buscar candidatos de doutorado"),
        )
        .exhaustive();
    }
    return c.json(result.data);
  })

  .get("/mestrado/:id", checkRole(["ADMIN", "TEACHER"]), async (c) => {
    const id = c.req.param("id");
    const result = await service.getCandidatoMestradoById(c, id);
    if (!result.ok) {
      throw new Error("Erro ao buscar candidato de mestrado por ID");
    }
    return c.json(result.data);
  })

  .get("/doutorado/:id", checkRole(["ADMIN", "TEACHER"]), async (c) => {
    const id = c.req.param("id");
    const result = await service.getCandidatoDoutoradoById(c, id);
    if (!result.ok) {
      throw new Error("Erro ao buscar candidato de doutorado por ID");
    }
    return c.json(result.data);
  })

  .get("/:id", checkRole(["ADMIN", "TEACHER"]), zValidator("query", candidatoPaginationQuerySchema), async (c) => {
    const id = c.req.param("id");
    const query = c.req.valid("query");
    const result = await service.getAllMyCandidates(c, id, query);

    if (!result.ok) {
      throw new Error("Erro ao buscar candidatos do avaliador");
    }
    return c.json(result.data);
  })

  // POSTS
  .post(
    "/mestrado",
    checkRole(["ADMIN"]),
    zValidator("json", uploadCandidatosMestradoSchema),
    async (c) => {
      const candidatos = c.req.valid("json");
      const result = await uploadCandidatosMestrado(c, candidatos);

      if (!result.ok) {
        console.error("Error uploading mestrado candidatos:", result.error);
        throw new AppError(500, "Erro ao fazer upload de candidatos");
      }
      return c.json({
        message: "Candidatos de mestrado adicionados com sucesso",
      });
    },
  )
  .post(
    "/doutorado",
    checkRole(["ADMIN"]),
    zValidator("json", uploadCandidatosDoutoradoSchema),
    async (c) => {
      const candidatos = c.req.valid("json");
      const result = await uploadCandidatosDoutorado(c, candidatos);

      if (!result.ok) {
        console.error("Error uploading doutorado candidatos:", result.error);
        throw new AppError(500, "Erro ao fazer upload de candidatos");
      }
      return c.json({
        message: "Candidatos de doutorado adicionados com sucesso",
      });
    },
  )

  // DELETS
  .delete("/mestrado/:id", checkRole(["ADMIN"]), async (c) => {
    const id = c.req.param("id");
    const result = await service.deleteCandidatoMestrado(c, id);

    if (!result.ok) {
      console.error(
        `Error deleting mestrado candidato with ID ${id}:`,
        result.error,
      );
      throw new AppError(500, "Erro ao deletar candidato");
    }
    if (!result.data) {
      throw new AppError(404, "Candidato não encontrado");
    }
    return c.json({ message: "Candidato de mestrado deletado com sucesso" });
  })

  .delete("/doutorado/:id", checkRole(["ADMIN"]), async (c) => {
    const id = c.req.param("id");
    const result = await service.deleteCandidatoDoutorado(c, id);

    if (!result.ok) {
      console.error(
        `Error deleting doutorado candidato with ID ${id}:`,
        result.error,
      );
      throw match(result.error)
        .with(
          { type: "database_error" },
          () => new AppError(500, "Erro ao deletar candidato"),
        )
        .exhaustive();
    }
    if (!result.data) {
      throw new AppError(404, "Candidato não encontrado");
    }

    return c.json({ message: "Candidato de doutorado deletado com sucesso" });
  })

  // PATCHES
  .patch(
    "/mestrado/:id",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("json", updateCandidatoMestradoSchema),
    async (c) => {
      const id = c.req.param("id");
      const body = c.req.valid("json");
      const result = await service.updateCandidatoMestrado(c, id, body);

      if (!result.ok) {
        console.error(
          `Error updating mestrado candidato with ID ${id}:`,
          result.error,
        );
        throw new AppError(500, "Erro ao atualizar candidato");
      }

      if (!result.data) {
        throw new AppError(404, "Candidato não encontrado");
      }

      return c.json(result.data);
    },
  )

  .patch(
    "/doutorado/:id",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("json", updateCandidatoDoutoradoSchema),
    async (c) => {
      const id = c.req.param("id");
      const body = c.req.valid("json");
      const result = await service.updateCandidatoDoutorado(c, id, body);
      if (!result.ok) {
        console.error(
          `Error updating doutorado candidato with ID ${id}:`,
          result.error,
        );
        throw new AppError(500, "Erro ao atualizar candidato");
      }

      if (!result.data) {
        throw new AppError(404, "Candidato não encontrado");
      }

      return c.json(result.data);
    },
  )

  .patch(
    "/mestrado/:id/dados-candidatos",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    zValidator("json", updateCandidatoMestradoSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");
      const result = await service.updateCandidatoMestrado(c, id, body);
      if (!result.ok) throw new AppError(500, "Erro ao atualizar dados do candidato");
      if (!result.data) throw new AppError(404, "Candidato não encontrado");
      return c.json(result.data);
    },
  )

  .patch(
    "/doutorado/:id/dados-candidatos",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    zValidator("json", updateCandidatoDoutoradoSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");
      const result = await service.updateCandidatoDoutorado(c, id, body);
      if (!result.ok) throw new AppError(500, "Erro ao atualizar dados do candidato");
      if (!result.data) throw new AppError(404, "Candidato não encontrado");
      return c.json(result.data);
    },
  )

  .patch(
    "/mestrado/:id/nota",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    zValidator("json", updateNotaMestradoSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");
      const result = await updateNotaMestrado(c, id, body);
      if (!result.ok) throw erroAvaliacao(result.error);

      return c.json({ ...result.data.nota, resultado: result.data.resultado });
    },
  )

  .patch(
    "/doutorado/:id/nota",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    zValidator("json", updateNotaDoutoradoSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");
      const result = await updateNotaDoutorado(c, id, body);
      if (!result.ok) throw erroAvaliacao(result.error);

      return c.json({ ...result.data.nota, resultado: result.data.resultado });
    },
  )

  .patch(
    "/mestrado/:id/nota/etapa-i",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    zValidator("json", updateNotaMestradoEtapaISchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");
      const result = await updateNotaMestradoEtapaI(c, id, body);
      if (!result.ok) throw erroAvaliacao(result.error);
      return c.json({ ...result.data.nota, resultado: result.data.resultado });
    },
  )

  .patch(
    "/mestrado/:id/nota/etapa-ii",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    zValidator("json", updateNotaMestradoEtapaIISchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");
      const result = await updateNotaMestradoEtapaII(c, id, body);
      if (!result.ok) throw erroAvaliacao(result.error);
      return c.json({ ...result.data.nota, resultado: result.data.resultado });
    },
  )

  .patch(
    "/doutorado/:id/nota/etapa-i",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    zValidator("json", updateNotaDoutoradoEtapaISchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");
      const result = await updateNotaDoutoradoEtapaI(c, id, body);
      if (!result.ok) throw erroAvaliacao(result.error);
      return c.json({ ...result.data.nota, resultado: result.data.resultado });
    },
  )

  .patch(
    "/doutorado/:id/nota/etapa-ii",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    zValidator("json", updateNotaDoutoradoEtapaIISchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");
      const result = await updateNotaDoutoradoEtapaII(c, id, body);
      if (!result.ok) throw erroAvaliacao(result.error);
      return c.json({ ...result.data.nota, resultado: result.data.resultado });
    },
  )

  .post(
    "/mestrado/:id/auditoria",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const result = await confirmarAuditoriaMestrado(c, id);
      if (!result.ok) throw erroAuditoria(result.error);

      return c.json(result.data);
    },
  )

  .post(
    "/doutorado/:id/auditoria",
    checkRole(["ADMIN", "TEACHER"]),
    zValidator("param", candidatoIdParamsSchema),
    async (c) => {
      const { id } = c.req.valid("param");
      const result = await confirmarAuditoriaDoutorado(c, id);
      if (!result.ok) throw erroAuditoria(result.error);

      return c.json(result.data);
    },
  );
