import { useQuery } from "@tanstack/react-query"

import apiClient from "@/shared/services/apiClient"
import { rpcReturn } from "@/shared/lib/utils"

export function useEntrevistas() {
  return useQuery({
    queryKey: ["entrevistas"],
    queryFn: async () => {
      const response = await apiClient.entrevista.$get()
      return rpcReturn(response)
    },
  })
}
