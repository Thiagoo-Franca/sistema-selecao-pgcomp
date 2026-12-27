import { rpcReturn } from "@/shared/lib/utils"
import apiClient from "@/shared/services/apiClient"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import type {
  CandidatoDoutoradoComRelacoes,
  UpdateCandidatoDoutoradoInput,
  UpdateNotaDoutoradoInput,
  UploadCandidatosDoutoradoInput,
} from "@tcc/server"
import { toast } from "sonner"

export const useUploadCandidatosDoutorado = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (candidatos: UploadCandidatosDoutoradoInput) => {
      const response = await apiClient.candidato.doutorado.$post({ json: candidatos })
      return rpcReturn(response)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidatos", "doutorado"] })
      queryClient.removeQueries({ queryKey: ["candidatoDoutorado"] })
      toast.success("Candidatos de doutorado adicionados com sucesso!")
    },
    onError: (error) => {
      toast.error(`Erro ao adicionar candidatos: ${error.message}`)
    },
  })
}

export const useUpdateCandidatoDoutorado = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string | number
      body: UpdateCandidatoDoutoradoInput
    }) => {
      const response = await apiClient.candidato.doutorado[":id"]["dados-candidatos"].$patch({
        param: { id: String(data.id) },
        json: data.body,
      })
      return rpcReturn(response) as unknown as CandidatoDoutoradoComRelacoes
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos", "doutorado"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoDoutorado", variables.id] })
    },
  })
}

export const useUpdateCandidatoDoutoradoNota = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string | number
      body: UpdateNotaDoutoradoInput
    }) => {
      const response = await apiClient.candidato.doutorado[":id"].nota.$patch({
        param: { id: String(data.id) },
        json: data.body,
      })
      return rpcReturn(response)
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoDoutorado", variables.id] })
    },
  })
}

export const useUpdateCandidatoDoutoradoNotaEtapaI = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      id: string | number
      body: {
        msc: number
        areaFormacaoGraduacao?: string | null
        fatorAreaFormacaoGraduacao: number
        conceitoCapesMestrado: number
        a1a2a3a4: number
        b1b2b3b4: number
      }
    }) => {
      const response = await apiClient.candidato.doutorado[":id"].nota["etapa-i"].$patch({
        param: { id: String(data.id) },
        json: data.body,
      })
      return rpcReturn(response)
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoDoutorado", variables.id] })
    },
  })
}

export const useUpdateCandidatoDoutoradoNotaEtapaII = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { id: string | number; body: { notaAnteprojeto: number } }) => {
      const response = await apiClient.candidato.doutorado[":id"].nota["etapa-ii"].$patch({
        param: { id: String(data.id) },
        json: data.body,
      })
      return rpcReturn(response)
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoDoutorado", variables.id] })
    },
  })
}

export const useDeleteCandidatoDoutorado = (id: string | number) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.candidato.doutorado[":id"].$delete({
        param: { id: String(id) },
      })
      return rpcReturn(response) as unknown as { message: string }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.removeQueries({ queryKey: ["candidatoDoutorado", id] })
      toast.success("Candidato de doutorado deletado com sucesso!")
    },
    onError: (error) => {
      toast.error(`Erro ao deletar candidato de doutorado: ${error.message}`)
    },
  })
}

export const useConfirmarAuditoriaDoutorado = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.candidato.doutorado[":id"].auditoria.$post({
        param: { id },
      })
      return rpcReturn(response)
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["candidatos"] })
      queryClient.invalidateQueries({ queryKey: ["candidatoDoutorado", id] })
    },
  })
}
