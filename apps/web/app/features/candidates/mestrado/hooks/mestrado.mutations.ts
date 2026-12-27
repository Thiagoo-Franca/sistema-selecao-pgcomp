import { rpcReturn } from "@/shared/lib/utils"
import apiClient from "@/shared/services/apiClient"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import type {
  CandidatoMestradoComRelacoes,
  NotaMestradoUpdate,
  UpdateCandidatoMestradoInput,
  UploadCandidatosMestradoInput,
} from "@tcc/server"
import { toast } from "sonner"

export function useUploadCandidatosMestrado() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (candidatos: UploadCandidatosMestradoInput) => {
      const response = await apiClient.candidato.mestrado.$post({ json: candidatos })
      return rpcReturn(response)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.removeQueries({ queryKey: ["candidatoMestrado"] })
      toast.success("Candidatos de mestrado adicionados com sucesso!")
    },
    onError: (error) => {
      toast.error(`Erro ao adicionar candidatos: ${error.message}`)
    },
  })
}

export const useUpdateCandidatoMestrado = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string | number
      body: UpdateCandidatoMestradoInput
    }) => {
      const response = await apiClient.candidato.mestrado[":id"]["dados-candidatos"].$patch({
        param: { id: String(data.id) },
        json: data.body,
      })
      return rpcReturn(response) as unknown as CandidatoMestradoComRelacoes
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoMestrado", variables.id] })
    },
  })
}

export const useUpdateCandidatoMestradoNota = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { id: string | number; body: NotaMestradoUpdate }) => {
      const response = await apiClient.candidato.mestrado[":id"].nota.$patch({
        param: { id: String(data.id) },
        json: data.body,
      })
      return rpcReturn(response)
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoMestrado", variables.id] })
    },
  })
}

export const useUpdateCandidatoMestradoNotaEtapaI = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string | number
      body: {
        grad: number
        area: number
        enade: number
        a1a2a3a4: number
        b1b2b3b4: number
        icIt: number
        poscomp: number
        disciplinaPosCapes6Mais: number
        disciplinaPosCapes3a5: number
      }
    }) => {
      const response = await apiClient.candidato.mestrado[":id"].nota["etapa-i"].$patch({
        param: { id: String(data.id) },
        json: data.body,
      })
      return rpcReturn(response)
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoMestrado", variables.id] })
    },
  })
}

export const useUpdateCandidatoMestradoNotaEtapaII = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { id: string | number; body: { notaEtapaII: number } }) => {
      const response = await apiClient.candidato.mestrado[":id"].nota["etapa-ii"].$patch({
        param: { id: String(data.id) },
        json: data.body,
      })
      return rpcReturn(response)
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoMestrado", variables.id] })
    },
  })
}

export const useDeleteCandidatoMestrado = (id: string | number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.candidato.mestrado[":id"].$delete({
        param: { id: String(id) },
      })
      return rpcReturn(response) as unknown as { message: string }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.removeQueries({ queryKey: ["candidatoMestrado", id] })
      toast.success("Candidato de mestrado deletado com sucesso!")
    },
    onError: (error) => {
      toast.error(`Erro ao deletar candidato de mestrado: ${error.message}`)
    },
  })
}

export const useConfirmarAuditoriaMestrado = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.candidato.mestrado[":id"].auditoria.$post({
        param: { id },
      })
      return rpcReturn(response)
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoMestrado", id] })
    },
  })
}
