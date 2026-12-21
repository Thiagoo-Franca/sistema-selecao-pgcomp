// Regras puras do fluxo avaliação → auditoria (sem I/O).
import { NOTA_MINIMA_ETAPA_I_MESTRADO } from "@tcc/shared";
import type {
  CandidatoComResponsaveis,
  UsuarioAcessoCandidato,
} from "../candidato/index.js";

export type ResultadoAvaliacao = {
  etapa: "I" | "II";
  // null quando a etapa ainda não tem critério de aprovação próprio
  // (Etapa I do doutorado, sem a nota do anteprojeto).
  aprovado: boolean | null;
  nota: number;
};

type CalculoNota = { notaEtapaI: number; pontuacao: number; aprovado: boolean };

export const temNota = (valor: number | null | undefined): valor is number =>
  typeof valor === "number" && !Number.isNaN(valor);

export function resultadoAvaliacaoMestrado(
  calculo: CalculoNota,
  notaEtapaII: number | null | undefined,
): ResultadoAvaliacao {
  if (calculo.notaEtapaI < NOTA_MINIMA_ETAPA_I_MESTRADO) {
    return { etapa: "I", aprovado: false, nota: calculo.notaEtapaI };
  }
  if (!temNota(notaEtapaII)) {
    return { etapa: "I", aprovado: true, nota: calculo.notaEtapaI };
  }
  return { etapa: "II", aprovado: calculo.aprovado, nota: calculo.pontuacao };
}

export function resultadoAvaliacaoDoutorado(
  calculo: CalculoNota,
  notaAnteprojeto: number | null | undefined,
): ResultadoAvaliacao {
  if (!temNota(notaAnteprojeto)) {
    return { etapa: "I", aprovado: null, nota: calculo.notaEtapaI };
  }
  return { etapa: "II", aprovado: calculo.aprovado, nota: calculo.pontuacao };
}

// Só o avaliador do candidato (ou um ADMIN) registra a avaliação.
export function podeSalvarAvaliacao(
  usuario: UsuarioAcessoCandidato,
  candidato: CandidatoComResponsaveis,
): boolean {
  return usuario.role === "ADMIN" || candidato.avaliadorId === usuario.id;
}

export type EstadoNota = {
  avaliado: boolean;
  auditado: boolean;
  avaliadoPorId: string | null;
};

export type BloqueioAuditoria =
  | "apenas_auditor"
  | "avaliacao_pendente"
  | "auditoria_ja_confirmada"
  | "auditor_e_avaliador";

// Diz por que a auditoria não pode ser confirmada, ou null se pode.
export function bloqueioAuditoria(
  usuario: UsuarioAcessoCandidato,
  candidato: CandidatoComResponsaveis,
  nota: EstadoNota | undefined,
): BloqueioAuditoria | null {
  if (usuario.role !== "ADMIN" && candidato.auditorId !== usuario.id) {
    return "apenas_auditor";
  }
  if (!nota?.avaliado) return "avaliacao_pendente";
  if (nota.auditado) return "auditoria_ja_confirmada";
  if (nota.avaliadoPorId === usuario.id) return "auditor_e_avaliador";
  return null;
}

// Uma avaliação nova (que desfaz a auditoria) só acontece se alguma parte
// da nota mudou, ou se a nota ainda não tinha sido avaliada.
export function registraNovaAvaliacao(
  atual: Record<string, unknown> | undefined,
  body: Record<string, unknown>,
): boolean {
  if (!atual?.avaliado) return true;
  return Object.entries(body).some(
    ([campo, valor]) => valor !== undefined && atual[campo] !== valor,
  );
}
