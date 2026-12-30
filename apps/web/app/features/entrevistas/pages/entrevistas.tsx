import type { Route } from "./+types/entrevistas"

import { useEntrevistas } from "../hooks/entrevistas.queries"
import { EntrevistasTable } from "../components/entrevistas-table"
import { Skeleton } from "@/shared/ui/skeleton"
import { useState } from "react"
import { EntrevistaDetailsDialog } from "../components/entrevista-details-dialog"
import { AgendarEntrevistaDialog } from "../components/agendar-entrevista-dialog"
import type { Entrevista } from "../components/entrevistas-table"

export const meta: Route.MetaFunction = () => [
  { title: "SISSEL - Entrevistas" },
]

export default function EntrevistasPage() {
  const entrevistasQuery = useEntrevistas()
  const [selectedEntrevista, setSelectedEntrevista] = useState<Entrevista | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleSelect = (entrevista: Entrevista) => {
    setSelectedEntrevista(entrevista)
    setIsDialogOpen(true)
  }

  return (
    <div className="min-w-0">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Entrevistas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Consulte os horários e responsáveis pelas entrevistas.
          </p>
        </div>
        <AgendarEntrevistaDialog />
      </div>

      {entrevistasQuery.isPending && !entrevistasQuery.data ? (
        <div className="rounded-md border bg-white p-4">
          <Skeleton className="mb-3 h-8 w-full" />
          <Skeleton className="mb-2 h-14 w-full" />
          <Skeleton className="mb-2 h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : null}

      {entrevistasQuery.isError ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
          Erro ao carregar entrevistas:{" "}
          {entrevistasQuery.error.message || "Erro desconhecido"}
        </div>
      ) : null}

      {entrevistasQuery.isSuccess && entrevistasQuery.data.length === 0 ? (
        <div className="flex h-[200px] w-full items-center justify-center rounded-lg border border-dashed bg-white text-sm text-muted-foreground">
          Nenhuma entrevista encontrada.
        </div>
      ) : null}

      {entrevistasQuery.isSuccess && entrevistasQuery.data.length > 0 ? (
        <EntrevistasTable
          entrevistas={entrevistasQuery.data}
          onSelect={handleSelect}
        />
      ) : null}

      <EntrevistaDetailsDialog
        entrevista={selectedEntrevista}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  )
}
