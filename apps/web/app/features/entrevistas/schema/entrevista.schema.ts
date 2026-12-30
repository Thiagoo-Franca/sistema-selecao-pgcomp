import { AREAS } from "@tcc/shared"
import { z } from "zod"

export const agendarEntrevistaSchema = z.object({
  responsaveis: z
    .array(z.string().uuid("Responsável inválido"))
    .min(1, "Selecione pelo menos um responsável"),
  area: z.enum(AREAS, { required_error: "Área é obrigatória" }),
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data é obrigatória"),
  horario: z
    .string()
    .regex(
      /^([01]\d|2[0-3]):[0-5]\d$/,
      "Hora deve estar entre 00:00 e 23:59",
    ),
  grupo: z.coerce
    .number({ invalid_type_error: "Grupo deve ser um número inteiro" })
    .int("Grupo deve ser um número inteiro")
    .positive("Grupo deve ser positivo"),
  link: z.string().trim().url("Informe uma URL válida"),
})

export type AgendarEntrevistaFormData = z.infer<typeof agendarEntrevistaSchema>
