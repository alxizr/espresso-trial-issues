import type { Severity, Status } from "@workspace/types"

export const STATUS_VALUES = [
  "open",
  "in_progress",
  "resolved",
] as const satisfies readonly Status[]
export const SEVERITY_VALUES = [
  "minor",
  "major",
  "critical",
] as const satisfies readonly Severity[]
export const ISSUE_SORT_FIELDS = [
  "id",
  "createdAt",
  "title",
  "severity",
  "status",
  "site",
] as const
export const ISSUE_SORT_ORDERS = ["asc", "desc"] as const

export type IssueSortBy = (typeof ISSUE_SORT_FIELDS)[number]
export type IssueSortOrder = (typeof ISSUE_SORT_ORDERS)[number]

export type IssueListFilters = {
  search?: string
  status?: Status[]
  severity?: Severity[]
  site?: string
  page: number
  limit: number
  sortBy?: IssueSortBy
  sortOrder?: IssueSortOrder
}

export function isStatus(value: string): value is Status {
  return STATUS_VALUES.includes(value as Status)
}

export function isSeverity(value: string): value is Severity {
  return SEVERITY_VALUES.includes(value as Severity)
}

export function isIssueSortBy(value: string): value is IssueSortBy {
  return ISSUE_SORT_FIELDS.includes(value as IssueSortBy)
}

export function isIssueSortOrder(value: string): value is IssueSortOrder {
  return ISSUE_SORT_ORDERS.includes(value as IssueSortOrder)
}

export function parseFilterValues<T extends string>(
  value: string | null,
  isAllowed: (candidate: string) => candidate is T
): T[] | undefined {
  if (!value) return undefined

  const parsed = value
    .split(",")
    .map((candidate) => candidate.trim())
    .filter(isAllowed)

  const unique = [...new Set(parsed)]
  return unique.length ? unique : undefined
}
