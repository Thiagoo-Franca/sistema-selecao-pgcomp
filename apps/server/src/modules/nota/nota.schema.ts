import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { NotaDoutorado, NotaMestrado } from "../../database/schema.js";

export const notaMestradoInputSchema = createInsertSchema(NotaMestrado)
  .omit({
    id: true,
    idCandidato: true,
    avaliado: true,
    notaFinal: true,
    formulaVersion: true,
    aprovadosEtapaI: true,
    aprovadoEtapaII: true,
    avaliadoEm: true,
    avaliadoPorId: true,
    auditado: true,
    auditadoEm: true,
    auditadoPorId: true,
    createdAt: true,
    updatedAt: true,
  })
  .partial();

export const notaDoutoradoInputSchema = createInsertSchema(NotaDoutorado)
  .omit({
    id: true,
    idCandidato: true,
    avaliado: true,
    notaFinal: true,
    formulaVersion: true,
    aprovadosEtapaI: true,
    aprovadoEtapaII: true,
    avaliadoEm: true,
    avaliadoPorId: true,
    auditado: true,
    auditadoEm: true,
    auditadoPorId: true,
    createdAt: true,
    updatedAt: true,
  })
  .partial();

export const updateNotaMestradoSchema = z.object({
  grad: z.number().nullable().optional(),
  area: z.number().nullable().optional(),
  enade: z.number().nullable().optional(),
  a1a2a3a4: z.number().nullable().optional(),
  b1b2b3b4: z.number().nullable().optional(),
  icIt: z.number().nullable().optional(),
  poscomp: z.number().nullable().optional(),
  disciplinaPosCapes6Mais: z.number().nullable().optional(),
  disciplinaPosCapes3a5: z.number().nullable().optional(),
  notaEtapaII: z.number().nullable().optional(),
}).strict();

export const updateNotaDoutoradoSchema = z.object({
  msc: z.number().nullable().optional(),
  areaFormacaoGraduacao: z.string().nullable().optional(),
  fatorAreaFormacaoGraduacao: z.number().nullable().optional(),
  conceitoCapesMestrado: z.number().nullable().optional(),
  a1a2a3a4: z.number().nullable().optional(),
  b1b2b3b4: z.number().nullable().optional(),
  notaAnteprojeto: z.number().nullable().optional(),
}).strict();

export const updateNotaMestradoEtapaISchema = z.object({
  grad: z.number(),
  area: z.number(),
  enade: z.number(),
  a1a2a3a4: z.number(),
  b1b2b3b4: z.number(),
  icIt: z.number(),
  poscomp: z.number(),
  disciplinaPosCapes6Mais: z.number(),
  disciplinaPosCapes3a5: z.number(),
}).strict();

export const updateNotaMestradoEtapaIISchema = z.object({
  notaEtapaII: z.number(),
}).strict();

export const updateNotaDoutoradoEtapaISchema = z.object({
  msc: z.number(),
  areaFormacaoGraduacao: z.string().nullable().optional(),
  fatorAreaFormacaoGraduacao: z.number(),
  conceitoCapesMestrado: z.number(),
  a1a2a3a4: z.number(),
  b1b2b3b4: z.number(),
}).strict();

export const updateNotaDoutoradoEtapaIISchema = z.object({
  notaAnteprojeto: z.number(),
}).strict();

export type UpdateNotaMestradoInput = z.infer<
  typeof updateNotaMestradoSchema
>;
export type UpdateNotaDoutoradoInput = z.infer<
  typeof updateNotaDoutoradoSchema
>;
export type UpdateNotaMestradoEtapaIInput = z.infer<typeof updateNotaMestradoEtapaISchema>;
export type UpdateNotaMestradoEtapaIIInput = z.infer<typeof updateNotaMestradoEtapaIISchema>;
export type UpdateNotaDoutoradoEtapaIInput = z.infer<typeof updateNotaDoutoradoEtapaISchema>;
export type UpdateNotaDoutoradoEtapaIIInput = z.infer<typeof updateNotaDoutoradoEtapaIISchema>;
