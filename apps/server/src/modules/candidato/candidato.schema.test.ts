import { describe, expect, it } from "vitest";
import {
  candidatoPaginationQuerySchema,
  updateCandidatoDoutoradoSchema,
} from "./candidato.schema.js";

describe("updateCandidatoDoutoradoSchema", () => {
  it("mantém universidade e curso do mestrado com os nomes das colunas", () => {
    const result = updateCandidatoDoutoradoSchema.parse({
      nomeUniversidadeMestrado: "UFRJ",
      nomeCursoMestrado: "Engenharia",
    });
    expect(result).toEqual({
      nomeUniversidadeMestrado: "UFRJ",
      nomeCursoMestrado: "Engenharia",
    });
  });

  describe("candidatoPaginationQuerySchema", () => {
    it("converte aprovadosEtapaI para boolean", () => {
      expect(candidatoPaginationQuerySchema.parse({ aprovadosEtapaI: "true" }).aprovadosEtapaI).toBe(true);
      expect(candidatoPaginationQuerySchema.parse({ aprovadosEtapaI: "false" }).aprovadosEtapaI).toBe(false);
    });

    it("converte aprovadoEtapaII para boolean", () => {
      expect(candidatoPaginationQuerySchema.parse({ aprovadoEtapaII: "true" }).aprovadoEtapaII).toBe(true);
      expect(candidatoPaginationQuerySchema.parse({ aprovadoEtapaII: "false" }).aprovadoEtapaII).toBe(false);
    });

    it("converte heteroidentificacao para boolean", () => {
      expect(candidatoPaginationQuerySchema.parse({ heteroidentificacao: "true" }).heteroidentificacao).toBe(true);
    });
  });
});
