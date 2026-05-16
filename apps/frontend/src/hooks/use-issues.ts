import { useQuery } from "@tanstack/react-query"

import { issuesApi } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import type { IssueListFilters } from "@/types/issues"

export function useIssues(filters: IssueListFilters) {
  return useQuery({
    queryKey: queryKeys.issues.list(filters),
    queryFn: () => issuesApi.list(filters),
  })
}
