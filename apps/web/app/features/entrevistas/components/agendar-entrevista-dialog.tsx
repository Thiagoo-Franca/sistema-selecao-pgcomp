import { AREAS, AREA_LABEL } from "@tcc/shared"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { CalendarIcon, Check, ChevronsUpDown, X } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"

import { useUser } from "@/features/auth"
import { useTeachers } from "@/features/users/hooks"
import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Calendar } from "@/shared/ui/calendar"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/shared/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form"
import { Input } from "@/shared/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select"
import { useCreateEntrevista } from "../hooks/entrevistas.mutations"
import {
  agendarEntrevistaSchema,
  type AgendarEntrevistaFormData,
} from "../schema/entrevista.schema"

function toDateValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function formatHoraInput(value: string) {
  const numeros = value.replace(/\D/g, "").slice(0, 4)
  if (numeros.length <= 2) return numeros
  return `${numeros.slice(0, 2)}:${numeros.slice(2)}`
}

export function AgendarEntrevistaDialog() {
  const [open, setOpen] = useState(false)
  const [responsaveisOpen, setResponsaveisOpen] = useState(false)
  const [dateOpen, setDateOpen] = useState(false)

  const userQuery = useUser()
  const teachersQuery = useTeachers({ page: 1, limit: 100 })
  const createMutation = useCreateEntrevista()

  const form = useForm<AgendarEntrevistaFormData>({
    resolver: zodResolver(agendarEntrevistaSchema),
    defaultValues: {
      responsaveis: [],
      area: undefined,
      data: "",
      horario: "",
      grupo: 1,
      link: "",
    },
  })

  useEffect(() => {
    if (open && userQuery.data?.id) {
      const responsaveis = form.getValues("responsaveis")
      if (responsaveis.length === 0) {
        form.setValue("responsaveis", [userQuery.data.id])
      }
    }
  }, [open, userQuery.data?.id, form])

  const rawTeachers = teachersQuery.data
  const teachers =
    rawTeachers && "data" in rawTeachers ? rawTeachers.data : []

  const resetAndClose = () => {
    form.reset({
      responsaveis: userQuery.data?.id ? [userQuery.data.id] : [],
      area: undefined,
      data: "",
      horario: "",
      grupo: 1,
      link: "",
    })
    setOpen(false)
  }

  const onSubmit = (data: AgendarEntrevistaFormData) => {
    createMutation.mutate(data, {
      onSuccess: resetAndClose,
    })
  }

  const selectedResponsaveis = form.watch("responsaveis")

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (createMutation.isPending) return
        setOpen(nextOpen)
        if (!nextOpen) resetAndClose()
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          className="h-9 w-full bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2 text-sm text-white hover:from-violet-600 hover:to-indigo-600 sm:w-[300px] sm:max-w-[300px]"
        >
          Agendar entrevista
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Agendar entrevista</DialogTitle>
          <DialogDescription>
            Informe os dados da entrevista e selecione os responsáveis.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="responsaveis"
              render={({ field }) => {
                const selectedNames = teachers
                  .filter((teacher) => field.value.includes(teacher.id))
                  .map((teacher) => teacher.nome)

                const toggleResponsible = (id: string) => {
                  field.onChange(
                    field.value.includes(id)
                      ? field.value.filter((item) => item !== id)
                      : [...field.value, id],
                  )
                }

                return (
                  <FormItem>
                    <FormLabel>Responsáveis</FormLabel>
                    <Popover open={responsaveisOpen} onOpenChange={setResponsaveisOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            type="button"
                            variant="outline"
                            role="combobox"
                            aria-expanded={responsaveisOpen}
                            className="w-full justify-between font-normal"
                          >
                            <span className={cn("truncate", !field.value.length && "text-muted-foreground")}>
                              {field.value.length
                                ? `${field.value.length} responsável(is) selecionado(s)`
                                : "Selecione os responsáveis"}
                            </span>
                            <ChevronsUpDown className="h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Buscar professor..." />
                          <CommandList>
                            <CommandEmpty>Nenhum professor encontrado.</CommandEmpty>
                            <CommandGroup>
                              {teachers.map((teacher) => (
                                <CommandItem
                                  key={teacher.id}
                                  value={`${teacher.nome} ${teacher.email}`}
                                  onSelect={() => toggleResponsible(teacher.id)}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      field.value.includes(teacher.id)
                                        ? "opacity-100"
                                        : "opacity-0",
                                    )}
                                  />
                                  {teacher.nome}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    {selectedNames.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {selectedNames.map((name) => {
                          const teacher = teachers.find((item) => item.nome === name)
                          if (!teacher) return null
                          return (
                            <Badge key={teacher.id} variant="secondary" className="gap-1">
                              {name}
                              <button
                                type="button"
                                onClick={() => toggleResponsible(teacher.id)}
                                aria-label={`Remover ${name}`}
                                className="rounded-sm opacity-70 hover:opacity-100"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          )
                        })}
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )
              }}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="area"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Área</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a área" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {AREAS.map((area) => (
                          <SelectItem key={area} value={area}>
                            {AREA_LABEL[area]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="data"
                render={({ field }) => {
                  const selectedDate = field.value
                    ? (() => {
                        const [year, month, day] = field.value.split("-").map(Number)
                        return new Date(year, month - 1, day)
                      })()
                    : undefined

                  return (
                    <FormItem className="flex flex-col">
                      <FormLabel>Data</FormLabel>
                      <Popover open={dateOpen} onOpenChange={setDateOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !field.value && "text-muted-foreground",
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {selectedDate
                                ? format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
                                : "Selecione a data"}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            locale={ptBR}
                            selected={selectedDate}
                            onSelect={(date) => {
                              if (date) {
                                field.onChange(toDateValue(date))
                                setDateOpen(false)
                              }
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )
                }}
              />

              <FormField
                control={form.control}
                name="horario"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hora</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        placeholder="Ex: 16:45"
                        {...field}
                        onChange={(event) => field.onChange(formatHoraInput(event.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="grupo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grupo</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} step={1} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="link"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Link</FormLabel>
                    <FormControl>
                      <Input type="text" placeholder="https://" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={resetAndClose}
                disabled={createMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700"
              >
                {createMutation.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
