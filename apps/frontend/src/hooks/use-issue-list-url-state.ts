import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"

import type { Severity, Status } from "@workspace/types"
import {
  isIssueSortBy,
  isIssueSortOrder,
  isSeverity,
  isStatus,
  parseFilterValues,
  type IssueListFilters,
  type IssueSortBy,
  type IssueSortOrder,
} from "@/types/issues"

const PAGE_SIZE = 20

function parsePage(value: string | null) {
  const parsed = Number(value ?? "1")
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1
}

function serializeValues(values: string[]) {
  return values.length ? values.join(",") : undefined
}

export function useIssueListUrlState() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearch = searchParams.get("search") ?? ""
  const [searchState, setSearchState] = useState(() => ({
    source: urlSearch,
    value: urlSearch,
  }))
  const searchInput =
    searchState.source === urlSearch ? searchState.value : urlSearch

  const filters: IssueListFilters = useMemo(() => {
    const sortBy = searchParams.get("sortBy")
    const sortOrder = searchParams.get("sortOrder")
    const hasValidSort =
      sortBy &&
      sortOrder &&
      isIssueSortBy(sortBy) &&
      isIssueSortOrder(sortOrder)

    return {
      search: searchParams.get("search") ?? undefined,
      status: parseFilterValues(searchParams.get("status"), isStatus),
      severity: parseFilterValues(searchParams.get("severity"), isSeverity),
      page: parsePage(searchParams.get("page")),
      limit: PAGE_SIZE,
      sortBy: hasValidSort ? sortBy : undefined,
      sortOrder: hasValidSort ? sortOrder : undefined,
    }
  }, [searchParams])

  const selectedStatuses = filters.status ?? []
  const selectedSeverities = filters.severity ?? []
  const hasFilters =
    Boolean(filters.search) ||
    selectedStatuses.length > 0 ||
    selectedSeverities.length > 0

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearchParams((prev) => {
        const current = prev.get("search") ?? ""
        if (searchInput === current) return prev

        const next = new URLSearchParams(prev)
        if (searchInput) next.set("search", searchInput)
        else next.delete("search")
        next.set("page", "1")
        return next
      })
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [searchInput, setSearchParams])

  function setSearchInput(value: string) {
    setSearchState({ source: urlSearch, value })
  }

  function setPage(page: number) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set("page", String(Math.max(1, page)))
      return next
    })
  }

  function setSort(
    sortBy: IssueSortBy | undefined,
    sortOrder: IssueSortOrder | undefined
  ) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (sortBy && sortOrder) {
        next.set("sortBy", sortBy)
        next.set("sortOrder", sortOrder)
      } else {
        next.delete("sortBy")
        next.delete("sortOrder")
      }
      next.set("page", "1")
      return next
    })
  }

  function toggleValues(key: "status" | "severity", value: string) {
    setSearchParams((prev) => {
      const current: string[] =
        key === "status"
          ? (parseFilterValues<Status>(prev.get(key), isStatus) ?? [])
          : (parseFilterValues<Severity>(prev.get(key), isSeverity) ?? [])
      const nextValues = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
      const serialized = serializeValues(nextValues)
      const next = new URLSearchParams(prev)

      if (serialized) next.set(key, serialized)
      else next.delete(key)
      next.set("page", "1")
      return next
    })
  }

  function clearFilters() {
    setSearchState({ source: "", value: "" })
    setSearchParams({})
  }

  return {
    filters,
    hasFilters,
    searchInput,
    selectedStatuses,
    selectedSeverities,
    setSearchInput,
    setPage,
    setSort,
    toggleStatus: (value: string) => toggleValues("status", value),
    toggleSeverity: (value: string) => toggleValues("severity", value),
    clearFilters,
  }
}
