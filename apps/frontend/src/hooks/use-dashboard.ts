import { useQuery } from "@tanstack/react-query"

import { dashboardApi } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.all(),
    queryFn: () => dashboardApi.get(),
    refetchInterval: 30_000,
  })
}
