// Regras de exibição do fluxo avaliação → auditoria. O servidor é quem
// garante as regras; aqui só decidimos o que mostrar.

type UsuarioFluxo = { id: string; role: string } | null | undefined
type CandidatoFluxo = {
  avaliadorId: string | null
  auditorId: string | null
  notas: { avaliado: boolean; auditado: boolean; avaliadoPorId: string | null } | null
}

export type StatusAvaliacao = "pendente" | "avaliado" | "auditado"

export const STATUS_AVALIACAO_LABEL: Record<StatusAvaliacao, string> = {
  pendente: "Avaliação pendente",
  avaliado: "Auditoria pendente",
  auditado: "Auditado",
}

export function statusAvaliacao(estado: { avaliado: boolean; auditado: boolean }): StatusAvaliacao {
  if (estado.auditado) return "auditado"
  if (estado.avaliado) return "avaliado"
  return "pendente"
}

export function acoesDisponiveis(usuario: UsuarioFluxo, candidato: CandidatoFluxo) {
  const isAdmin = usuario?.role === "ADMIN"
  const podeAvaliar = isAdmin || (!!usuario && candidato.avaliadorId === usuario.id)
  const podeAuditar = isAdmin || (!!usuario && candidato.auditorId === usuario.id)
  const notas = candidato.notas

  let motivoAuditoriaBloqueada: string | null = null
  if (!notas?.avaliado) {
    motivoAuditoriaBloqueada = "A auditoria fica disponível depois que a avaliação for salva."
  } else if (notas.auditado) {
    motivoAuditoriaBloqueada = "A auditoria deste candidato já foi confirmada."
  } else if (usuario && notas.avaliadoPorId === usuario.id) {
    motivoAuditoriaBloqueada = "Quem avaliou o candidato não pode confirmar a auditoria."
  }

  return {
    podeAvaliar,
    podeAuditar,
    // Auditor (que não é avaliador nem ADMIN) só confere: formulário somente leitura.
    somenteLeitura: !podeAvaliar,
    motivoAuditoriaBloqueada,
  }
}

export type ResultadoAvaliacao = {
  etapa: "I" | "II"
  aprovado: boolean | null
  nota: number
}

export function mensagemResultado(resultado: ResultadoAvaliacao) {
  const nota = resultado.nota.toFixed(2)
  const etapa = resultado.etapa === "I" ? "Etapa I" : "seleção (resultado final)"
  if (resultado.aprovado === null) {
    return `Avaliação salva. Etapa I: nota ${nota}. O resultado depende da nota do anteprojeto.`
  }
  return resultado.aprovado
    ? `Avaliação salva. Candidato aprovado na ${etapa} (nota ${nota}).`
    : `Avaliação salva. Candidato reprovado na ${etapa} (nota ${nota}).`
}
