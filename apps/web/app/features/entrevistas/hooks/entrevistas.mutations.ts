import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import apiClient from "@/shared/services/apiClient"
import { rpcReturn } from "@/shared/lib/utils"

export interface UpdateEntrevistaData {
  data?: string
  horario?: string
  grupo?: number
  area?: "CVIS" | "CD" | "ICOT" | "SIBW" | "IEDU" | "ES" | "RCSD" | "SCTR" | "SSEG"
  link?: string
  responsaveis?: string[]
}

export interface CreateEntrevistaData {
  data: string
  horario: string
  grupo: number
  area: "CVIS" | "CD" | "ICOT" | "SIBW" | "IEDU" | "ES" | "RCSD" | "SCTR" | "SSEG"
  link: string
  responsaveis: string[]
}

export function useCreateEntrevista() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateEntrevistaData) => {
      const response = await apiClient.entrevista.$post({ json: data })
      return rpcReturn(response)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entrevistas"] })
      toast.success("Entrevista agendada com sucesso")
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao agendar entrevista")
    },
  })
}

export function useUpdateEntrevista() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateEntrevistaData }) => {
      const response = await apiClient.entrevista[":id"].$patch({
        param: { id },
        json: data,
      })
      return rpcReturn(response)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["entrevistas"] })
      toast.success("Entrevista atualizada com sucesso")
    },
    onError: (error: Error) => {
      toast.error(error.message || "Erro ao atualizar entrevista")
    },
  })
}
