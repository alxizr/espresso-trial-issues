import { useState } from "react"
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

import { ImportButton } from "@/components/import/ImportButton"
import { ImportProgress } from "@/components/import/ImportProgress"
import { IssueFilters as IssueFiltersBar } from "@/components/issues/IssueFilters"
import { IssueSheet } from "@/components/issues/IssueSheet"
import { IssuesDataTable } from "@/components/issues/IssuesDataTable"
import { useIssueListUrlState } from "@/hooks/use-issue-list-url-state"
import { useIssues } from "@/hooks/use-issues"

type IssuesToolbarProps = {
  isFetching: boolean
  onCreateIssue: () => void
  onRefresh: () => void
}

function IssuesToolbar({
  isFetching,
  onCreateIssue,
  onRefresh,
}: IssuesToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-bold tracking-tight">Issues</h1>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw
            className={
              isFetching ? "mr-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4"
            }
          />
          Refresh
        </Button>
        <ImportButton />
        <Button type="button" onClick={onCreateIssue}>
          + New Issue
        </Button>
      </div>
    </div>
  )
}

function IssuesErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-destructive">
          Could not load issues. Check your connection and try again.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      </div>
    </div>
  )
}

type IssuesPaginationProps = {
  currentPage: number
  limit: number
  total: number
  totalPages: number
  onPageChange: (page: number) => void
}

function IssuesPagination({
  currentPage,
  limit,
  total,
  totalPages,
  onPageChange,
}: IssuesPaginationProps) {
  return (
    <div className="flex items-center justify-between px-2 py-4">
      <p className="text-sm text-muted-foreground">
        Showing{" "}
        {total === 0 ? 0 : Math.min((currentPage - 1) * limit + 1, total)}–
        {Math.min(currentPage * limit, total)} of {total} issues
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {currentPage} of {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

export function IssuesPage() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const issueListState = useIssueListUrlState()
  const { filters } = issueListState

  const { data, isLoading, isError, refetch, isFetching } = useIssues(filters)
  const total = data?.total ?? 0
  const limit = filters.limit ?? 20
  const currentPage = filters.page ?? 1
  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div className="space-y-6">
      <IssuesToolbar
        isFetching={isFetching}
        onCreateIssue={() => setSheetOpen(true)}
        onRefresh={() => void refetch()}
      />

      {/* Import Progress */}
      <ImportProgress />

      {/* Filters */}
      <IssueFiltersBar
        hasFilters={issueListState.hasFilters}
        search={issueListState.searchInput}
        selectedStatuses={issueListState.selectedStatuses}
        selectedSeverities={issueListState.selectedSeverities}
        onSearchChange={issueListState.setSearchInput}
        onToggleStatus={issueListState.toggleStatus}
        onToggleSeverity={issueListState.toggleSeverity}
        onClear={issueListState.clearFilters}
      />

      {isError ? <IssuesErrorBanner onRetry={() => void refetch()} /> : null}

      {/* Table */}
      <IssuesDataTable
        data={data?.data}
        isLoading={isLoading}
        page={currentPage}
        limit={limit}
        sortBy={filters.sortBy}
        sortOrder={filters.sortOrder}
        onSortChange={issueListState.setSort}
      />

      <IssuesPagination
        currentPage={currentPage}
        limit={limit}
        total={total}
        totalPages={totalPages}
        onPageChange={issueListState.setPage}
      />

      {/* Edit/Create Sheet */}
      <IssueSheet open={sheetOpen} onOpenChange={setSheetOpen} issue={null} />
    </div>
  )
}
