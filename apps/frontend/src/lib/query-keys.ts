import type { IssueListFilters } from "@/types/issues"

export const queryKeys = {
  issues: {
    all: () => ["issues"] as const,
    list: (f: IssueListFilters) => ["issues", "list", f] as const,
  },
  dashboard: {
    all: () => ["dashboard"] as const,
  },
  import: (jobId: string) => ["import", jobId] as const,
}
