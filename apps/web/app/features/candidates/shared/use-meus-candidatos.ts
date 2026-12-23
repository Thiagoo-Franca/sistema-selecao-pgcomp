import { rpcReturn } from "@/shared/lib/utils"
import { useQuery, keepPreviousData } from "@tanstack/react-query"
import apiClient from "@/shared/services/apiClient"
import type { PaginationParams } from "@/shared/types/pagination"

interface UseCandidatesByTeacherIdOptions extends PaginationParams {
  enabled?: boolean
  aprovadosEtapaI?: boolean
  aprovadoEtapaII?: boolean
  heteroidentificacao?: boolean
}

export const useCandidatesByTeacherId = (id: string | number, options: UseCandidatesByTeacherIdOptions = {}) => {
  const { page = 1, limit = 10, search, sortBy, order, enabled = true, aprovadosEtapaI, aprovadoEtapaII, heteroidentificacao } = options

  return useQuery({
    queryKey: ["candidatos", "lista", id, { page, limit, search, sortBy, order, aprovadosEtapaI, aprovadoEtapaII, heteroidentificacao }],
    queryFn: async () => {
      const response = await apiClient.candidato[":id"].$get({
        param: { id: String(id) },
        query: {
          page: String(page),
          limit: String(limit),
          ...(aprovadosEtapaI !== undefined && { aprovadosEtapaI: String(aprovadosEtapaI) }),
          ...(aprovadoEtapaII !== undefined && { aprovadoEtapaII: String(aprovadoEtapaII) }),
          ...(heteroidentificacao !== undefined && { heteroidentificacao: String(heteroidentificacao) }),
          ...(search && { search }),
          ...(sortBy && { sortBy }),
          ...(order && { order }),
        },
      })
      return rpcReturn(response)
    },
    enabled: !!id && enabled,
    placeholderData: keepPreviousData,
  })
}
