export {
  notaDoutoradoInputSchema,
  notaMestradoInputSchema,
  updateNotaDoutoradoSchema,
  updateNotaMestradoSchema,
} from "./nota.schema.js";
export {
  confirmarAuditoriaDoutorado,
  confirmarAuditoriaMestrado,
  updateNotaDoutorado,
  updateNotaMestrado,
  type ConfirmarAuditoriaError,
  type UpdateNotaError,
} from "./nota.service.js";
export type { ResultadoAvaliacao } from "./nota.fluxo.js";
