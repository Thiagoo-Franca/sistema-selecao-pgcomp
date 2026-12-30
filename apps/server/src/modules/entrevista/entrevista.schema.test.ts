import { describe, expect, it } from "vitest";
import {
  createEntrevistaSchema,
  updateEntrevistaSchema,
} from "./entrevista.schema.js";

describe("entrevista schemas", () => {
  it("aceita os campos públicos e normaliza responsáveis duplicados", () => {
    const id = "550e8400-e29b-41d4-a716-446655440000";
    const result = createEntrevistaSchema.parse({
      data: "2026-02-10",
      horario: "09:30",
      grupo: "2",
      area: "CD",
      link: "https://meet.google.com/abc-defg-hij",
      responsaveis: [id, id],
    });

    expect(result).toEqual({
      data: "2026-02-10",
      horario: "09:30:00",
      grupo: 2,
      area: "CD",
      link: "https://meet.google.com/abc-defg-hij",
      responsaveis: [id],
    });
  });

  it("rejeita campos de auditoria e campos desconhecidos", () => {
    expect(() =>
      createEntrevistaSchema.parse({
        data: "2026-02-10",
        horario: "09:30",
        grupo: 1,
        area: "CD",
        link: "https://meet.google.com/abc-defg-hij",
        created_by: "550e8400-e29b-41d4-a716-446655440000",
      }),
    ).toThrow();

    expect(() =>
      updateEntrevistaSchema.parse({
        updated_by: "550e8400-e29b-41d4-a716-446655440000",
      }),
    ).toThrow();
  });

  it("rejeita horários fora do formato ou intervalo brasileiro", () => {
    for (const horario of ["9:30", "24:00", "23:60", "09:30:00", "ab:cd"]) {
      expect(() =>
        createEntrevistaSchema.parse({
          data: "2026-02-10",
          horario,
          grupo: 1,
          area: "CD",
          link: "https://meet.google.com/abc-defg-hij",
        }),
      ).toThrow();
    }
  });

  it("rejeita link inválido e área fora do enum", () => {
    expect(() =>
      createEntrevistaSchema.parse({
        data: "2026-02-10",
        horario: "09:30",
        grupo: 1,
        area: "AREA_INEXISTENTE",
        link: "não-é-url",
      }),
    ).toThrow();
  });
});
