import { AREA_LABEL } from "@tcc/shared"
import { ExternalLink } from "lucide-react"

export interface Entrevista {
  id: string
  data: string
  horario: string
  grupo: number
  area: keyof typeof AREA_LABEL
  link: string
  responsaveis: Array<{
    id: string
    nome: string
    email: string
  }>
  createdBy: string
  updatedBy: string
  createdByUser: { id: string; nome: string; email: string } | null
  updatedByUser: { id: string; nome: string; email: string } | null
  createdAt: string
  updatedAt: string
}

interface EntrevistasTableProps {
  entrevistas: Entrevista[]
  onSelect: (entrevista: Entrevista) => void
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-")
  return `${day}/${month}/${year}`
}

function formatTime(value: string) {
  return value.slice(0, 5)
}

export function EntrevistasTable({ entrevistas, onSelect }: EntrevistasTableProps) {
  const gridCols =
    "grid-cols-[minmax(8rem,1.35fr)_minmax(10rem,1.45fr)_7rem_5.5rem_5.5rem_minmax(12rem,1fr)] md:grid-cols-[14rem_18rem_8rem_7rem_7rem_18rem]"

  return (
    <div className="w-full min-w-0">
      <div className="w-full overflow-x-auto md:pb-2">
        <div className="flex w-full min-w-0 flex-col gap-2 md:w-[88rem] md:min-w-[88rem]">
          <div
            className={`grid w-full min-w-0 ${gridCols} gap-3 px-2 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground md:px-4`}
          >
            <span>Link</span>
            <span>Responsáveis</span>
            <span>Data</span>
            <span>Hora</span>
            <span>Grupo</span>
            <span>Área</span>
          </div>

          <div className="flex w-full flex-col gap-2">
            {entrevistas.map((entrevista) => (
              <div
                key={entrevista.id}
                onClick={() => onSelect(entrevista)}
                className={`grid w-full min-w-0 cursor-pointer ${gridCols} gap-3 rounded-lg border border-transparent bg-white px-2 py-3 text-sm shadow-sm transition-all hover:border-blue-200 hover:shadow-md md:px-4`}
              >
                <div className="col-span-1 flex min-w-0 items-center">
                  <a
                    href={entrevista.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex max-w-full items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    <span className="truncate">Acessar entrevista</span>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                  </a>
                </div>
                <div className="col-span-1 flex min-w-0 items-center break-words text-neutral-700">
                  {entrevista.responsaveis.length > 0
                    ? entrevista.responsaveis.map((responsavel) => responsavel.nome).join(", ")
                    : "Sem responsáveis"}
                </div>
                <div className="col-span-1 flex items-center text-neutral-600">
                  {formatDate(entrevista.data)}
                </div>
                <div className="col-span-1 flex items-center text-neutral-600">
                  {formatTime(entrevista.horario)}
                </div>
                <div className="col-span-1 flex items-center">
                  <span className="inline-flex rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
                    Grupo {entrevista.grupo}
                  </span>
                </div>
                <div className="col-span-1 flex min-w-0 items-center break-words text-neutral-600">
                  {AREA_LABEL[entrevista.area]}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
