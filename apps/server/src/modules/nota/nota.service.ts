import { eq } from "drizzle-orm";
import type { Context } from "hono";
import {
  CandidatoDoutorado,
  CandidatoMestrado,
  NotaDoutorado,
  NotaMestrado,
  type SelectNotaDoutorado,
  type SelectNotaMestrado,
} from "../../database/schema.js";
import { logDatabaseError } from "../../database/errors.js";
import { err, ok, type AppResult } from "../../result.js";
import { getUsuarioAutenticado } from "../auth/index.js";
import { podeAcessarCandidato } from "../candidato/index.js";
import {
  calcularDoutoradoNota,
  calcularMestradoNota,
  paraNumeroSeguro,
} from "@tcc/shared";
import type { AppVariables } from "../../types.js";
import type {
  UpdateNotaDoutoradoInput,
  UpdateNotaMestradoInput,
  UpdateNotaDoutoradoEtapaIInput,
  UpdateNotaDoutoradoEtapaIIInput,
  UpdateNotaMestradoEtapaIInput,
  UpdateNotaMestradoEtapaIIInput,
} from "./nota.schema.js";
import {
  bloqueioAuditoria,
  podeSalvarAvaliacao,
  registraNovaAvaliacao,
  resultadoAvaliacaoDoutorado,
  resultadoAvaliacaoMestrado,
  type BloqueioAuditoria,
  type ResultadoAvaliacao,
} from "./nota.fluxo.js";

export type UpdateNotaError =
  | { type: "candidato_not_found" }
  | { type: "apenas_avaliador" }
  | { type: "etapa_i_pendente" }
  | { type: "etapa_i_reprovada" }
  | { type: "database_error"; error: unknown };

export type ConfirmarAuditoriaError =
  | { type: "candidato_not_found" }
  | { type: BloqueioAuditoria }
  | { type: "database_error"; error: unknown };

type NotaAvaliada<TNota> = { nota: TNota; resultado: ResultadoAvaliacao };

const numero = (value: number | null | undefined) =>
  paraNumeroSeguro(value ?? undefined);

// Avaliação nova: grava as partes, recalcula e desfaz uma auditoria anterior.
const camposNovaAvaliacao = (
  notaFinal: number,
  usuarioId: string,
  now: Date,
) => ({
  avaliado: true,
  notaFinal,
  formulaVersion: 1,
  avaliadoEm: now,
  avaliadoPorId: usuarioId,
  auditado: false,
  auditadoEm: null,
  auditadoPorId: null,
  updatedAt: now,
});

const camposAuditoria = (usuarioId: string, now: Date) => ({
  auditado: true,
  auditadoEm: now,
  auditadoPorId: usuarioId,
  updatedAt: now,
});

export const updateNotaMestrado = async (
  c: Context<{ Variables: AppVariables }>,
  idCandidato: string,
  body: UpdateNotaMestradoInput,
): Promise<
  AppResult<NotaAvaliada<SelectNotaMestrado>, UpdateNotaError>
> => {
  const db = c.get("db");
  const usuario = getUsuarioAutenticado(c);

  try {
    return await db.transaction(async (tx) => {
      const [candidato] = await tx
        .select({
          avaliadorId: CandidatoMestrado.avaliadorId,
          auditorId: CandidatoMestrado.auditorId,
        })
        .from(CandidatoMestrado)
        .where(eq(CandidatoMestrado.id, idCandidato))
        .limit(1)
        .for("update");

      if (!candidato || !podeAcessarCandidato(usuario, candidato)) {
        return err({ type: "candidato_not_found" });
      }
      if (!podeSalvarAvaliacao(usuario, candidato)) {
        return err({ type: "apenas_avaliador" });
      }

      const [atual] = await tx
        .select()
        .from(NotaMestrado)
        .where(eq(NotaMestrado.idCandidato, idCandidato))
        .limit(1)
        .for("update");

      const partes = { ...atual, ...body };
      const calculo = calcularMestradoNota({
        grad: numero(partes.grad),
        area: numero(partes.area),
        enade: numero(partes.enade),
        a1a2a3a4: numero(partes.a1a2a3a4),
        b1b2b3b4: numero(partes.b1b2b3b4),
        icIt: numero(partes.icIt),
        poscomp: numero(partes.poscomp),
        disciplinaPosCapes6Mais: numero(partes.disciplinaPosCapes6Mais),
        disciplinaPosCapes3a5: numero(partes.disciplinaPosCapes3a5),
        notaEtapaII: numero(partes.notaEtapaII),
      });
      const resultado = resultadoAvaliacaoMestrado(calculo, partes.notaEtapaII);

      if (atual && !registraNovaAvaliacao(atual, body)) {
        return ok({ nota: atual, resultado });
      }

      const values = {
        ...body,
        ...camposNovaAvaliacao(calculo.pontuacao, usuario.id, new Date()),
        aprovadosEtapaI: resultado.etapa === "I" ? resultado.aprovado : true,
        aprovadoEtapaII: resultado.etapa === "II" ? resultado.aprovado : null,
      };

      const [salva] = await tx
        .insert(NotaMestrado)
        .values({ idCandidato, ...values })
        .onConflictDoUpdate({
          target: NotaMestrado.idCandidato,
          set: values,
        })
        .returning();

      return ok({ nota: salva, resultado });
    });
  } catch (error) {
    logDatabaseError(
      `Error updating nota mestrado for candidato ID ${idCandidato}:`,
      error,
    );
    return err({ type: "database_error", error });
  }
};

export const updateNotaDoutorado = async (
  c: Context<{ Variables: AppVariables }>,
  idCandidato: string,
  body: UpdateNotaDoutoradoInput,
): Promise<
  AppResult<NotaAvaliada<SelectNotaDoutorado>, UpdateNotaError>
> => {
  const db = c.get("db");
  const usuario = getUsuarioAutenticado(c);

  try {
    return await db.transaction(async (tx) => {
      const [candidato] = await tx
        .select({
          avaliadorId: CandidatoDoutorado.avaliadorId,
          auditorId: CandidatoDoutorado.auditorId,
        })
        .from(CandidatoDoutorado)
        .where(eq(CandidatoDoutorado.id, idCandidato))
        .limit(1)
        .for("update");

      if (!candidato || !podeAcessarCandidato(usuario, candidato)) {
        return err({ type: "candidato_not_found" });
      }
      if (!podeSalvarAvaliacao(usuario, candidato)) {
        return err({ type: "apenas_avaliador" });
      }

      const [atual] = await tx
        .select()
        .from(NotaDoutorado)
        .where(eq(NotaDoutorado.idCandidato, idCandidato))
        .limit(1)
        .for("update");

      const partes = { ...atual, ...body };
      const calculo = calcularDoutoradoNota({
        msc: numero(partes.msc),
        fatorAreaFormacaoGraduacao: numero(partes.fatorAreaFormacaoGraduacao),
        conceitoCapesMestrado: numero(partes.conceitoCapesMestrado),
        a1a2a3a4: numero(partes.a1a2a3a4),
        b1b2b3b4: numero(partes.b1b2b3b4),
        notaAnteprojeto: numero(partes.notaAnteprojeto),
      });
      const resultado = resultadoAvaliacaoDoutorado(
        calculo,
        partes.notaAnteprojeto,
      );

      if (atual && !registraNovaAvaliacao(atual, body)) {
        return ok({ nota: atual, resultado });
      }

      const values = {
        ...body,
        ...camposNovaAvaliacao(calculo.pontuacao, usuario.id, new Date()),
        aprovadosEtapaI: resultado.etapa === "I" ? resultado.aprovado : null,
        aprovadoEtapaII: resultado.etapa === "II" ? resultado.aprovado : null,
      };

      const [salva] = await tx
        .insert(NotaDoutorado)
        .values({ idCandidato, ...values })
        .onConflictDoUpdate({
          target: NotaDoutorado.idCandidato,
          set: values,
        })
        .returning();

      return ok({ nota: salva, resultado });
    });
  } catch (error) {
    logDatabaseError(
      `Error updating nota doutorado for candidato ID ${idCandidato}:`,
      error,
    );
    return err({ type: "database_error", error });
  }
};

export const updateNotaMestradoEtapaI = async (
  c: Context<{ Variables: AppVariables }>,
  idCandidato: string,
  body: UpdateNotaMestradoEtapaIInput,
): Promise<AppResult<NotaAvaliada<SelectNotaMestrado>, UpdateNotaError>> => {
  const db = c.get("db");
  const usuario = getUsuarioAutenticado(c);
  try {
    return await db.transaction(async (tx) => {
      const [candidato] = await tx.select({
        avaliadorId: CandidatoMestrado.avaliadorId,
        auditorId: CandidatoMestrado.auditorId,
      }).from(CandidatoMestrado).where(eq(CandidatoMestrado.id, idCandidato)).limit(1).for("update");
      if (!candidato || !podeAcessarCandidato(usuario, candidato)) return err({ type: "candidato_not_found" as const });
      if (!podeSalvarAvaliacao(usuario, candidato)) return err({ type: "apenas_avaliador" as const });

      const [atual] = await tx.select().from(NotaMestrado).where(eq(NotaMestrado.idCandidato, idCandidato)).limit(1).for("update");
      const partes = { ...atual, ...body };
      const calculo = calcularMestradoNota({
        grad: numero(partes.grad),
        area: numero(partes.area),
        enade: numero(partes.enade),
        a1a2a3a4: numero(partes.a1a2a3a4),
        b1b2b3b4: numero(partes.b1b2b3b4),
        icIt: numero(partes.icIt),
        poscomp: numero(partes.poscomp),
        disciplinaPosCapes6Mais: numero(partes.disciplinaPosCapes6Mais),
        disciplinaPosCapes3a5: numero(partes.disciplinaPosCapes3a5),
        notaEtapaII: 0,
      });
      const aprovadoEtapaI = calculo.notaEtapaI >= 6;
      const notaEtapaII = atual?.notaEtapaII ?? null;
      const calculoCompleto =
        aprovadoEtapaI && typeof notaEtapaII === "number"
          ? calcularMestradoNota({
              grad: numero(partes.grad),
              area: numero(partes.area),
              enade: numero(partes.enade),
              a1a2a3a4: numero(partes.a1a2a3a4),
              b1b2b3b4: numero(partes.b1b2b3b4),
              icIt: numero(partes.icIt),
              poscomp: numero(partes.poscomp),
              disciplinaPosCapes6Mais: numero(partes.disciplinaPosCapes6Mais),
              disciplinaPosCapes3a5: numero(partes.disciplinaPosCapes3a5),
              notaEtapaII,
            })
          : null;
      const notaFinal = calculoCompleto?.pontuacao ?? calculo.notaEtapaI;
      const aprovadoEtapaII = calculoCompleto ? calculoCompleto.aprovado : aprovadoEtapaI ? null : false;
      const resultado = { etapa: "I" as const, aprovado: aprovadoEtapaI, nota: calculo.notaEtapaI };
      if (atual && !registraNovaAvaliacao(atual, body)) {
        return ok({ nota: atual, resultado });
      }
      const values = {
        ...body,
        ...camposNovaAvaliacao(notaFinal, usuario.id, new Date()),
        aprovadosEtapaI: aprovadoEtapaI,
        aprovadoEtapaII,
      };
      const [salva] = await tx.insert(NotaMestrado).values({ idCandidato, ...values }).onConflictDoUpdate({
        target: NotaMestrado.idCandidato,
        set: values,
      }).returning();
      return ok({ nota: salva, resultado });
    });
  } catch (error) {
    logDatabaseError(`Error updating etapa I mestrado for candidato ID ${idCandidato}:`, error);
    return err({ type: "database_error" as const, error });
  }
};

export const updateNotaMestradoEtapaII = async (
  c: Context<{ Variables: AppVariables }>,
  idCandidato: string,
  body: UpdateNotaMestradoEtapaIIInput,
): Promise<AppResult<NotaAvaliada<SelectNotaMestrado>, UpdateNotaError>> => {
  const db = c.get("db");
  const usuario = getUsuarioAutenticado(c);
  try {
    return await db.transaction(async (tx) => {
      const [candidato] = await tx.select({
        avaliadorId: CandidatoMestrado.avaliadorId,
        auditorId: CandidatoMestrado.auditorId,
      }).from(CandidatoMestrado).where(eq(CandidatoMestrado.id, idCandidato)).limit(1).for("update");
      if (!candidato || !podeAcessarCandidato(usuario, candidato)) return err({ type: "candidato_not_found" as const });
      if (!podeSalvarAvaliacao(usuario, candidato)) return err({ type: "apenas_avaliador" as const });

      const [atual] = await tx.select().from(NotaMestrado).where(eq(NotaMestrado.idCandidato, idCandidato)).limit(1).for("update");
      if (!atual?.aprovadosEtapaI) {
        return atual?.aprovadosEtapaI === false
          ? err({ type: "etapa_i_reprovada" as const })
          : err({ type: "etapa_i_pendente" as const });
      }
      const partes = { ...atual, ...body };
      const calculo = calcularMestradoNota({
        grad: numero(partes.grad),
        area: numero(partes.area),
        enade: numero(partes.enade),
        a1a2a3a4: numero(partes.a1a2a3a4),
        b1b2b3b4: numero(partes.b1b2b3b4),
        icIt: numero(partes.icIt),
        poscomp: numero(partes.poscomp),
        disciplinaPosCapes6Mais: numero(partes.disciplinaPosCapes6Mais),
        disciplinaPosCapes3a5: numero(partes.disciplinaPosCapes3a5),
        notaEtapaII: body.notaEtapaII,
      });
      const aprovadoEtapaII = calculo.aprovado;
      const resultado = { etapa: "II" as const, aprovado: aprovadoEtapaII, nota: calculo.pontuacao };
      if (atual && !registraNovaAvaliacao(atual, body)) {
        return ok({ nota: atual, resultado });
      }
      const values = {
        ...body,
        ...camposNovaAvaliacao(calculo.pontuacao, usuario.id, new Date()),
        aprovadosEtapaI: true,
        aprovadoEtapaII,
      };
      const [salva] = await tx.insert(NotaMestrado).values({ idCandidato, ...values }).onConflictDoUpdate({
        target: NotaMestrado.idCandidato,
        set: values,
      }).returning();
      return ok({ nota: salva, resultado });
    });
  } catch (error) {
    logDatabaseError(`Error updating etapa II mestrado for candidato ID ${idCandidato}:`, error);
    return err({ type: "database_error" as const, error });
  }
};

export const updateNotaDoutoradoEtapaI = async (
  c: Context<{ Variables: AppVariables }>,
  idCandidato: string,
  body: UpdateNotaDoutoradoEtapaIInput,
): Promise<AppResult<NotaAvaliada<SelectNotaDoutorado>, UpdateNotaError>> => {
  const db = c.get("db");
  const usuario = getUsuarioAutenticado(c);
  try {
    return await db.transaction(async (tx) => {
      const [candidato] = await tx.select({
        avaliadorId: CandidatoDoutorado.avaliadorId,
        auditorId: CandidatoDoutorado.auditorId,
      }).from(CandidatoDoutorado).where(eq(CandidatoDoutorado.id, idCandidato)).limit(1).for("update");
      if (!candidato || !podeAcessarCandidato(usuario, candidato)) return err({ type: "candidato_not_found" as const });
      if (!podeSalvarAvaliacao(usuario, candidato)) return err({ type: "apenas_avaliador" as const });

      const [atual] = await tx.select().from(NotaDoutorado).where(eq(NotaDoutorado.idCandidato, idCandidato)).limit(1).for("update");
      const partes = { ...atual, ...body };
      const calculo = calcularDoutoradoNota({
        msc: numero(partes.msc),
        fatorAreaFormacaoGraduacao: numero(partes.fatorAreaFormacaoGraduacao),
        conceitoCapesMestrado: numero(partes.conceitoCapesMestrado),
        a1a2a3a4: numero(partes.a1a2a3a4),
        b1b2b3b4: numero(partes.b1b2b3b4),
        notaAnteprojeto: 0,
      });
      const notaAnteprojeto = atual?.notaAnteprojeto ?? null;
      const calculoCompleto =
        typeof notaAnteprojeto === "number"
          ? calcularDoutoradoNota({
              msc: numero(partes.msc),
              fatorAreaFormacaoGraduacao: numero(partes.fatorAreaFormacaoGraduacao),
              conceitoCapesMestrado: numero(partes.conceitoCapesMestrado),
              a1a2a3a4: numero(partes.a1a2a3a4),
              b1b2b3b4: numero(partes.b1b2b3b4),
              notaAnteprojeto,
            })
          : null;
      const notaFinal = calculoCompleto?.pontuacao ?? calculo.notaEtapaI;
      const aprovadoEtapaI = calculo.notaEtapaI > 6;
      const aprovadoEtapaII = aprovadoEtapaI ? (calculoCompleto?.aprovado ?? null) : false;
      const notaFinalEfetiva = aprovadoEtapaI ? notaFinal : calculo.notaEtapaI;
      const resultado = { etapa: "I" as const, aprovado: aprovadoEtapaI, nota: calculo.notaEtapaI };
      if (atual && !registraNovaAvaliacao(atual, body)) {
        return ok({ nota: atual, resultado });
      }
      const values = {
        ...body,
        ...camposNovaAvaliacao(notaFinalEfetiva, usuario.id, new Date()),
        aprovadosEtapaI: aprovadoEtapaI,
        aprovadoEtapaII,
      };
      const [salva] = await tx.insert(NotaDoutorado).values({ idCandidato, ...values }).onConflictDoUpdate({
        target: NotaDoutorado.idCandidato,
        set: values,
      }).returning();
      return ok({ nota: salva, resultado });
    });
  } catch (error) {
    logDatabaseError(`Error updating etapa I doutorado for candidato ID ${idCandidato}:`, error);
    return err({ type: "database_error" as const, error });
  }
};

export const updateNotaDoutoradoEtapaII = async (
  c: Context<{ Variables: AppVariables }>,
  idCandidato: string,
  body: UpdateNotaDoutoradoEtapaIIInput,
): Promise<AppResult<NotaAvaliada<SelectNotaDoutorado>, UpdateNotaError>> => {
  const db = c.get("db");
  const usuario = getUsuarioAutenticado(c);
  try {
    return await db.transaction(async (tx) => {
      const [candidato] = await tx.select({
        avaliadorId: CandidatoDoutorado.avaliadorId,
        auditorId: CandidatoDoutorado.auditorId,
      }).from(CandidatoDoutorado).where(eq(CandidatoDoutorado.id, idCandidato)).limit(1).for("update");
      if (!candidato || !podeAcessarCandidato(usuario, candidato)) return err({ type: "candidato_not_found" as const });
      if (!podeSalvarAvaliacao(usuario, candidato)) return err({ type: "apenas_avaliador" as const });

      const [atual] = await tx.select().from(NotaDoutorado).where(eq(NotaDoutorado.idCandidato, idCandidato)).limit(1).for("update");
      if (!atual?.avaliado) return err({ type: "etapa_i_pendente" as const });
      if (atual.aprovadosEtapaI === false) return err({ type: "etapa_i_reprovada" as const });
      if (atual.aprovadosEtapaI !== true) return err({ type: "etapa_i_pendente" as const });
      const partes = { ...atual, ...body };
      const calculo = calcularDoutoradoNota({
        msc: numero(partes.msc),
        fatorAreaFormacaoGraduacao: numero(partes.fatorAreaFormacaoGraduacao),
        conceitoCapesMestrado: numero(partes.conceitoCapesMestrado),
        a1a2a3a4: numero(partes.a1a2a3a4),
        b1b2b3b4: numero(partes.b1b2b3b4),
        notaAnteprojeto: body.notaAnteprojeto,
      });
      const aprovadoEtapaII = calculo.aprovado;
      const resultado = { etapa: "II" as const, aprovado: aprovadoEtapaII, nota: calculo.pontuacao };
      if (atual && !registraNovaAvaliacao(atual, body)) {
        return ok({ nota: atual, resultado });
      }
      const values = {
        ...body,
        ...camposNovaAvaliacao(calculo.pontuacao, usuario.id, new Date()),
        aprovadoEtapaII,
      };
      const [salva] = await tx.insert(NotaDoutorado).values({ idCandidato, ...values }).onConflictDoUpdate({
        target: NotaDoutorado.idCandidato,
        set: values,
      }).returning();
      return ok({ nota: salva, resultado });
    });
  } catch (error) {
    logDatabaseError(`Error updating etapa II doutorado for candidato ID ${idCandidato}:`, error);
    return err({ type: "database_error" as const, error });
  }
};

export const confirmarAuditoriaMestrado = async (
  c: Context<{ Variables: AppVariables }>,
  idCandidato: string,
): Promise<AppResult<SelectNotaMestrado, ConfirmarAuditoriaError>> => {
  const db = c.get("db");
  const usuario = getUsuarioAutenticado(c);

  try {
    return await db.transaction(async (tx) => {
      const [candidato] = await tx
        .select({
          avaliadorId: CandidatoMestrado.avaliadorId,
          auditorId: CandidatoMestrado.auditorId,
        })
        .from(CandidatoMestrado)
        .where(eq(CandidatoMestrado.id, idCandidato))
        .limit(1)
        .for("update");

      if (!candidato || !podeAcessarCandidato(usuario, candidato)) {
        return err({ type: "candidato_not_found" });
      }

      const [nota] = await tx
        .select()
        .from(NotaMestrado)
        .where(eq(NotaMestrado.idCandidato, idCandidato))
        .limit(1)
        .for("update");

      const bloqueio = bloqueioAuditoria(usuario, candidato, nota);
      if (bloqueio) return err({ type: bloqueio });

      const [auditada] = await tx
        .update(NotaMestrado)
        .set(camposAuditoria(usuario.id, new Date()))
        .where(eq(NotaMestrado.idCandidato, idCandidato))
        .returning();

      return ok(auditada);
    });
  } catch (error) {
    logDatabaseError(
      `Error confirming auditoria mestrado for candidato ID ${idCandidato}:`,
      error,
    );
    return err({ type: "database_error", error });
  }
};

export const confirmarAuditoriaDoutorado = async (
  c: Context<{ Variables: AppVariables }>,
  idCandidato: string,
): Promise<AppResult<SelectNotaDoutorado, ConfirmarAuditoriaError>> => {
  const db = c.get("db");
  const usuario = getUsuarioAutenticado(c);

  try {
    return await db.transaction(async (tx) => {
      const [candidato] = await tx
        .select({
          avaliadorId: CandidatoDoutorado.avaliadorId,
          auditorId: CandidatoDoutorado.auditorId,
        })
        .from(CandidatoDoutorado)
        .where(eq(CandidatoDoutorado.id, idCandidato))
        .limit(1)
        .for("update");

      if (!candidato || !podeAcessarCandidato(usuario, candidato)) {
        return err({ type: "candidato_not_found" });
      }

      const [nota] = await tx
        .select()
        .from(NotaDoutorado)
        .where(eq(NotaDoutorado.idCandidato, idCandidato))
        .limit(1)
        .for("update");

      const bloqueio = bloqueioAuditoria(usuario, candidato, nota);
      if (bloqueio) return err({ type: bloqueio });

      const [auditada] = await tx
        .update(NotaDoutorado)
        .set(camposAuditoria(usuario.id, new Date()))
        .where(eq(NotaDoutorado.idCandidato, idCandidato))
        .returning();

      return ok(auditada);
    });
  } catch (error) {
    logDatabaseError(
      `Error confirming auditoria doutorado for candidato ID ${idCandidato}:`,
      error,
    );
    return err({ type: "database_error", error });
  }
};
