import { AREAS, AREA_LABEL } from "@tcc/shared"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import { useUser } from "@/features/auth"
import { useTeachers } from "@/features/users/hooks"
import { Button } from "@/shared/ui/button"
import { Checkbox } from "@/shared/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog"
import { Input } from "@/shared/ui/input"
import { Label } from "@/shared/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select"
import { useUpdateEntrevista } from "../hooks/entrevistas.mutations"
import type { Entrevista } from "./entrevistas-table"

interface EntrevistaDetailsDialogProps {
  entrevista: Entrevista | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-")
  return `${day}/${month}/${year}`
}

function formatDateTime(value: string) {
  const date = new Date(value)
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date)
}

function formatHoraInput(value: string) {
  const numeros = value.replace(/\D/g, "").slice(0, 4)
  if (numeros.length <= 2) return numeros
  return `${numeros.slice(0, 2)}:${numeros.slice(2)}`
}

export function EntrevistaDetailsDialog({
  entrevista,
  open,
  onOpenChange,
}: EntrevistaDetailsDialogProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [data, setData] = useState("")
  const [horario, setHorario] = useState("")
  const [grupo, setGrupo] = useState(1)
  const [area, setArea] = useState<(typeof AREAS)[number]>("CVIS")
  const [link, setLink] = useState("")
  const [responsaveis, setResponsaveis] = useState<string[]>([])

  const userQuery = useUser()
  const teachersQuery = useTeachers({ page: 1, limit: 100 })
  const updateMutation = useUpdateEntrevista()

  useEffect(() => {
    if (!entrevista) return
    setData(entrevista.data)
    setHorario(entrevista.horario.slice(0, 5))
    setGrupo(entrevista.grupo)
    setArea(entrevista.area)
    setLink(entrevista.link)
    setResponsaveis(entrevista.responsaveis.map((responsavel) => responsavel.id))
    setIsEditing(false)
  }, [entrevista, open])

  if (!entrevista) return null

  const currentUser = userQuery.data
  const canEdit =
    currentUser?.role === "ADMIN" ||
    entrevista.responsaveis.some((responsavel) => responsavel.id === currentUser?.id)

  const teachers =
    teachersQuery.data && "data" in teachersQuery.data
      ? teachersQuery.data.data
      : []

  const resetFields = () => {
    setData(entrevista.data)
    setHorario(entrevista.horario.slice(0, 5))
    setGrupo(entrevista.grupo)
    setArea(entrevista.area)
    setLink(entrevista.link)
    setResponsaveis(entrevista.responsaveis.map((responsavel) => responsavel.id))
  }

  const handleCancel = () => {
    resetFields()
    setIsEditing(false)
  }

  const handleSave = () => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) {
      toast.error("Hora deve estar no formato HH:mm, entre 00:00 e 23:59")
      return
    }

    updateMutation.mutate(
      {
        id: entrevista.id,
        data: {
          data,
          horario,
          grupo,
          area,
          link: link.trim(),
          responsaveis,
        },
      },
      {
        onSuccess: () => {
          setIsEditing(false)
          onOpenChange(false)
        },
      },
    )
  }

  const toggleResponsavel = (id: string, checked: boolean) => {
    setResponsaveis((current) =>
      checked ? [...new Set([...current, id])] : current.filter((item) => item !== id),
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Detalhes da entrevista</DialogTitle>
          <DialogDescription>
            Visualize ou edite as informações da entrevista.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label>Link</Label>
            {isEditing ? (
              <Input type="url" value={link} onChange={(event) => setLink(event.target.value)} />
            ) : (
              <a
                href={entrevista.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block break-all text-sm font-medium text-blue-600 hover:underline"
              >
                {entrevista.link}
              </a>
            )}
          </div>

          <div className="space-y-2">
            <Label>Data</Label>
            {isEditing ? (
              <Input type="date" value={data} onChange={(event) => setData(event.target.value)} />
            ) : (
              <p className="text-sm">{formatDate(entrevista.data)}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Hora</Label>
            {isEditing ? (
              <Input
                type="text"
                inputMode="numeric"
                maxLength={5}
                placeholder="Ex: 16:45"
                value={horario}
                onChange={(event) => setHorario(formatHoraInput(event.target.value))}
              />
            ) : (
              <p className="text-sm">{entrevista.horario.slice(0, 5)}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Grupo</Label>
            {isEditing ? (
              <Input
                type="number"
                min={1}
                value={grupo}
                onChange={(event) => setGrupo(Number(event.target.value))}
              />
            ) : (
              <p className="text-sm">{entrevista.grupo}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Área</Label>
            {isEditing ? (
              <Select value={area} onValueChange={(value) => setArea(value as (typeof AREAS)[number])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AREAS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {AREA_LABEL[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <p className="text-sm">{AREA_LABEL[entrevista.area]}</p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label>Responsáveis</Label>
            {isEditing ? (
              <div className="max-h-40 space-y-2 overflow-y-auto rounded-md border p-3">
                {teachers.map((teacher) => (
                  <label key={teacher.id} className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={responsaveis.includes(teacher.id)}
                      onCheckedChange={(checked) => toggleResponsavel(teacher.id, checked === true)}
                    />
                    <span>{teacher.nome}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm">
                {entrevista.responsaveis.length
                  ? entrevista.responsaveis.map((responsavel) => responsavel.nome).join(", ")
                  : "Sem responsáveis"}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label>Criado por</Label>
            <p className="text-sm">{entrevista.createdByUser?.nome ?? entrevista.createdBy}</p>
          </div>
          <div className="space-y-1">
            <Label>Atualizado por</Label>
            <p className="text-sm">{entrevista.updatedByUser?.nome ?? entrevista.updatedBy}</p>
          </div>
          <div className="space-y-1">
            <Label>Criado em</Label>
            <p className="text-sm">{formatDateTime(entrevista.createdAt)}</p>
          </div>
          <div className="space-y-1">
            <Label>Atualizado em</Label>
            <p className="text-sm">{formatDateTime(entrevista.updatedAt)}</p>
          </div>
          <div className="space-y-1 sm:col-span-2">
            <Label>ID</Label>
            <p className="break-all text-xs text-muted-foreground">{entrevista.id}</p>
          </div>
        </div>

        <DialogFooter>
          {isEditing ? (
            <>
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={updateMutation.isPending}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700"
              >
                {updateMutation.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </>
          ) : (
            canEdit && (
              <Button type="button" onClick={() => setIsEditing(true)}>
                Editar
              </Button>
            )
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
