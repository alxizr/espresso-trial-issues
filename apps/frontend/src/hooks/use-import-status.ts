import { useQuery } from "@tanstack/react-query"

import { importApi } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"

export function useImportStatus(jobId: string | null) {
  return useQuery({
    queryKey: jobId ? queryKeys.import(jobId) : ["import", "none"],
    queryFn: () => importApi.status(jobId!),
    enabled: Boolean(jobId),
    refetchInterval: (q) => {
      const s = q.state.data?.state
      return s === "completed" || s === "failed" ? false : 1500
    },
  })
}
