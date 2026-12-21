import { describe, expect, it } from "vitest";
import {
  bloqueioAuditoria,
  podeSalvarAvaliacao,
  registraNovaAvaliacao,
  resultadoAvaliacaoDoutorado,
  resultadoAvaliacaoMestrado,
} from "./nota.fluxo.js";

const admin = { id: "admin", role: "ADMIN" as const };
const avaliador = { id: "avaliador", role: "TEACHER" as const };
const auditor = { id: "auditor", role: "TEACHER" as const };
const candidato = { avaliadorId: "avaliador", auditorId: "auditor" };
const avaliada = { avaliado: true, auditado: false, avaliadoPorId: "avaliador" };

describe("resultadoAvaliacaoMestrado", () => {
  it("reprova na Etapa I abaixo da nota mínima, mesmo com Etapa II", () => {
    expect(
      resultadoAvaliacaoMestrado(
        { notaEtapaI: 5.99, pontuacao: 7.5, aprovado: false },
        9,
      ),
    ).toEqual({ etapa: "I", aprovado: false, nota: 5.99 });
  });

  it("aprova na Etapa I quando ainda não há nota da Etapa II", () => {
    expect(
      resultadoAvaliacaoMestrado(
        { notaEtapaI: 6, pontuacao: 3, aprovado: false },
        null,
      ),
    ).toEqual({ etapa: "I", aprovado: true, nota: 6 });
  });

  it("trata NaN na Etapa II como nota ausente", () => {
    expect(
      resultadoAvaliacaoMestrado(
        { notaEtapaI: 8, pontuacao: 4, aprovado: false },
        Number.NaN,
      ).etapa,
    ).toBe("I");
  });

  it("usa o resultado final da fórmula quando há Etapa II", () => {
    expect(
      resultadoAvaliacaoMestrado(
        { notaEtapaI: 8, pontuacao: 7.5, aprovado: false },
        7,
      ),
    ).toEqual({ etapa: "II", aprovado: false, nota: 7.5 });
  });
});

describe("resultadoAvaliacaoDoutorado", () => {
  it("não decide aprovação sem a nota do anteprojeto", () => {
    expect(
      resultadoAvaliacaoDoutorado(
        { notaEtapaI: 8, pontuacao: 4, aprovado: false },
        undefined,
      ),
    ).toEqual({ etapa: "I", aprovado: null, nota: 8 });
  });

  it("usa o resultado final com a nota do anteprojeto", () => {
    expect(
      resultadoAvaliacaoDoutorado(
        { notaEtapaI: 8, pontuacao: 8.5, aprovado: true },
        9,
      ),
    ).toEqual({ etapa: "II", aprovado: true, nota: 8.5 });
  });
});

describe("podeSalvarAvaliacao", () => {
  it("permite o avaliador e o ADMIN, não o auditor", () => {
    expect(podeSalvarAvaliacao(avaliador, candidato)).toBe(true);
    expect(podeSalvarAvaliacao(admin, candidato)).toBe(true);
    expect(podeSalvarAvaliacao(auditor, candidato)).toBe(false);
  });
});

describe("bloqueioAuditoria", () => {
  it("só o auditor ou o ADMIN confirmam", () => {
    expect(bloqueioAuditoria(avaliador, candidato, avaliada)).toBe(
      "apenas_auditor",
    );
    expect(bloqueioAuditoria(auditor, candidato, avaliada)).toBeNull();
    expect(bloqueioAuditoria(admin, candidato, avaliada)).toBeNull();
  });

  it("exige avaliação concluída", () => {
    expect(bloqueioAuditoria(auditor, candidato, undefined)).toBe(
      "avaliacao_pendente",
    );
    expect(
      bloqueioAuditoria(auditor, candidato, { ...avaliada, avaliado: false }),
    ).toBe("avaliacao_pendente");
  });

  it("impede confirmar duas vezes", () => {
    expect(
      bloqueioAuditoria(auditor, candidato, { ...avaliada, auditado: true }),
    ).toBe("auditoria_ja_confirmada");
  });

  it("impede auditar a própria avaliação", () => {
    expect(
      bloqueioAuditoria(admin, candidato, { ...avaliada, avaliadoPorId: "admin" }),
    ).toBe("auditor_e_avaliador");
  });
});

describe("registraNovaAvaliacao", () => {
  it("é nova avaliação quando a nota ainda não foi avaliada", () => {
    expect(registraNovaAvaliacao(undefined, {})).toBe(true);
    expect(registraNovaAvaliacao({ avaliado: false, grad: 8 }, { grad: 8 })).toBe(
      true,
    );
  });

  it("não é nova avaliação quando nada mudou", () => {
    expect(
      registraNovaAvaliacao({ avaliado: true, grad: 8, area: 1 }, { grad: 8 }),
    ).toBe(false);
  });

  it("é nova avaliação quando alguma parte mudou", () => {
    expect(
      registraNovaAvaliacao({ avaliado: true, grad: 8 }, { grad: 9 }),
    ).toBe(true);
  });
});
