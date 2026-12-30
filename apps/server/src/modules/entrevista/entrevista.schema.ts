import { AREAS } from "@tcc/shared";
import { z } from "zod";

const dataSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

const horarioSchema = z
  .string()
  .regex(/^\d{2}:\d{2}(:\d{2})?$/, "Horário inválido")
  .transform((horario) =>
    horario.length === 5 ? `${horario}:00` : horario,
  );

const responsaveisSchema = z
  .array(z.string().uuid("Responsável inválido"))
  .transform((responsaveis) => [...new Set(responsaveis)]);

export const entrevistaCamposSchema = z.object({
  data: dataSchema,
  horario: horarioSchema,
  grupo: z.coerce.number().int().positive("Grupo deve ser positivo"),
  area: z.enum(AREAS),
  link: z.string().trim().url("Link inválido"),
  responsaveis: responsaveisSchema.optional(),
});

export const createEntrevistaSchema = entrevistaCamposSchema.strict();

export const updateEntrevistaSchema = entrevistaCamposSchema.partial().strict();

export const entrevistaIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export type CreateEntrevistaInput = z.infer<typeof createEntrevistaSchema>;
export type UpdateEntrevistaInput = z.infer<typeof updateEntrevistaSchema>;
