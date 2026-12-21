import { useNavigate } from "react-router"

import { LABELS, LABELS_DOUTORADO } from "@/shared/lib/constants"
import { capitalizarNomeCompleto } from "@/shared/lib/format"
import { ChevronUp } from "lucide-react"
import type { CandidatoHome } from "@/types"
import {
  STATUS_AVALIACAO_LABEL,
  statusAvaliacao,
  type StatusAvaliacao,
} from "@/features/candidates/shared/lib/fluxo-avaliacao"

const STATUS_COR: Record<StatusAvaliacao, string> = {
  pendente: "text-red-600",
  avaliado: "text-amber-600",
  auditado: "text-green-600",
}
import { handleSort } from "@/shared/lib/helpers"

interface HomeTableCandidatosProps {
  data: CandidatoHome[]
  searchQuery: string
  orderBy?: string
  order?: "asc" | "desc"
  setOrderBy?: (orderBy: string) => void
  setOrder?: (order: "asc" | "desc") => void
  onSort?: (key: string) => void
  type?: "mestrado" | "doutorado" | "meus"
}

export function HomeTableCandidatos({
  data,
  searchQuery,
  orderBy,
  order,
  setOrderBy,
  setOrder,
  onSort,
  type,
}: HomeTableCandidatosProps) {
  const navigate = useNavigate()

  const isDoutorado = type === "doutorado"
  const labels = isDoutorado ? LABELS_DOUTORADO : LABELS
  const gridCols = isDoutorado
    ? "grid-cols-[minmax(0,1.4fr)_5.5rem_minmax(0,1.3fr)_3.25rem_minmax(0,0.7fr)_minmax(0,0.85fr)_minmax(0,0.85fr)] md:grid-cols-[14rem_7rem_15rem_6rem_14rem_16rem_16rem]"
    : "grid-cols-[minmax(0,1.4fr)_5.5rem_minmax(0,1.3fr)_3.25rem_minmax(0,0.65fr)_minmax(0,0.65fr)_minmax(0,0.85fr)_minmax(0,0.85fr)] md:grid-cols-[14rem_7rem_15rem_6rem_7rem_7rem_16rem_16rem]"
  const desktopWidth = isDoutorado ? "md:w-[92rem] md:min-w-[92rem]" : "md:w-[92rem] md:min-w-[92rem]"

  return (
    <div className="relative w-full min-w-0">
      <div className="w-full overflow-x-auto md:pb-2">
        <div className={`flex w-full min-w-0 flex-col gap-2 ${desktopWidth}`}>
          <div
            className={`grid w-full min-w-0 ${gridCols} gap-2 px-2 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground md:gap-3 md:px-4 md:py-3`}
          >
            {labels.map((label) => (
              <div
                key={label.key}
                onClick={() => {
                  if (onSort) {
                    onSort(label.key)
                  } else {
                    handleSort(label.key, setOrderBy, setOrder, orderBy, order)
                  }
                }}
                className="flex w-full cursor-pointer items-center gap-1"
              >
                <ChevronUp
                  className={`inline-block h-4 w-4 cursor-pointer transition-transform duration-200 md:mr-1 flex-shrink-0 ${
                    orderBy === label.key && order === "asc" ? "rotate-180" : ""
                  }`}
                />
                <span className="whitespace-nowrap">{label.label}</span>
              </div>
            ))}
          </div>
          <div className="flex w-full flex-col gap-2">
            {data?.length > 0 ? (
              data.map((candidato: CandidatoHome) => (
            <div
              className={`grid w-full min-w-0 cursor-pointer ${gridCols} gap-2 rounded-lg border border-transparent bg-white px-2 py-3 text-sm shadow-sm transition-all hover:border-blue-200 hover:shadow-md md:gap-3 md:px-4`}
              key={candidato.id}
              onClick={() => navigate(`/${candidato.tipo?.toLocaleLowerCase()}/${candidato.id}`)}
            >
              <div className="col-span-1 flex min-w-0 items-center truncate font-medium text-neutral-900">
                {capitalizarNomeCompleto(candidato.nome ?? "")}
              </div>
              <div className="col-span-1 flex min-w-0 items-center justify-center">
                <span className="inline-flex max-w-full items-center truncate rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs font-medium text-indigo-700">
                  {candidato.tipo[0].toUpperCase() + candidato.tipo.slice(1).toLowerCase()}
                </span>
              </div>
              <div className="col-span-1 flex min-w-0 items-center truncate text-sm text-neutral-500">
                {candidato.email}
              </div>
              <div
                className={`col-span-1 flex items-center justify-center text-center text-sm ${STATUS_COR[statusAvaliacao(candidato)]}`}
              >
                {STATUS_AVALIACAO_LABEL[statusAvaliacao(candidato)]}
              </div>
              <div className="col-span-1 flex min-w-0 items-center break-words text-sm leading-snug text-neutral-500">
                {candidato.area1}
              </div>
              {!isDoutorado && (
                <div className="col-span-1 flex min-w-0 items-center break-words text-sm leading-snug text-neutral-500">
                  {candidato.area2}
                </div>
              )}
              <div className="col-span-1 flex min-w-0 items-center break-words text-sm leading-snug text-neutral-500">
                {candidato.avaliador}
              </div>
              <div className="col-span-1 flex min-w-0 items-center break-words text-sm leading-snug text-neutral-500">
                {candidato.auditor}
              </div>
            </div>
              ))
            ) : (
              <div className="mt-8 flex flex-col items-center justify-center gap-2 text-center">
                <p className="text-sm text-black">Nenhum candidato encontrado.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-2 right-0 top-0 hidden w-12 bg-gradient-to-l from-background to-transparent md:block" />
    </div>
  )
}