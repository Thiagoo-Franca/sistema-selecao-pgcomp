import { Button } from "@/shared/ui/button"
import { cn } from "@/shared/lib/utils"
import {
  STATUS_AVALIACAO_LABEL,
  statusAvaliacao,
} from "@/features/candidates/shared/lib/fluxo-avaliacao"

interface AcoesAvaliacaoProps {
  podeAvaliar: boolean
  podeAuditar: boolean
  motivoAuditoriaBloqueada: string | null
  avaliado: boolean
  auditado: boolean
  isSalvando: boolean
  isConfirmando: boolean
  onConfirmarAuditoria: () => void
}

const STATUS_CLASS = {
  pendente: "bg-red-50 text-red-700",
  avaliado: "bg-amber-50 text-amber-700",
  auditado: "bg-green-50 text-green-700",
} as const

export function AcoesAvaliacao({
  podeAvaliar,
  podeAuditar,
  motivoAuditoriaBloqueada,
  avaliado,
  auditado,
  isSalvando,
  isConfirmando,
  onConfirmarAuditoria,
}: AcoesAvaliacaoProps) {
  const status = statusAvaliacao({ avaliado, auditado })

  return (
    <div className="flex w-full max-w-[400px] flex-col gap-2">
      <span
        className={cn(
          "self-start rounded-md px-2 py-0.5 text-xs font-medium",
          STATUS_CLASS[status]
        )}
        aria-live="polite"
      >
        {STATUS_AVALIACAO_LABEL[status]}
      </span>

      {podeAvaliar && (
        <Button
          type="submit"
          className="w-full rounded-[8px] bg-green-500 p-2 text-white hover:bg-green-600"
          disabled={isSalvando || isConfirmando}
        >
          {isSalvando ? "Salvando..." : "Salvar avaliação"}
        </Button>
      )}

      {podeAuditar && (
        <>
          <Button
            type="button"
            className="w-full rounded-[8px] bg-blue-600 p-2 text-white hover:bg-blue-700"
            disabled={!!motivoAuditoriaBloqueada || isConfirmando || isSalvando}
            onClick={onConfirmarAuditoria}
          >
            {isConfirmando ? "Confirmando..." : "Confirmar auditoria"}
          </Button>
          {motivoAuditoriaBloqueada && (
            <p className="text-sm text-muted-foreground">{motivoAuditoriaBloqueada}</p>
          )}
        </>
      )}
    </div>
  )
}
