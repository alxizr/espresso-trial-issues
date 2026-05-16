import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { FilterPopover } from "./FilterPopover"

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
]

const SEVERITY_OPTIONS = [
  { value: "minor", label: "Minor" },
  { value: "major", label: "Major" },
  { value: "critical", label: "Critical" },
]

type IssueFiltersProps = {
  hasFilters: boolean
  search: string
  selectedStatuses: string[]
  selectedSeverities: string[]
  onSearchChange: (value: string) => void
  onToggleStatus: (value: string) => void
  onToggleSeverity: (value: string) => void
  onClear: () => void
}

export function IssueFilters({
  hasFilters,
  search,
  selectedStatuses,
  selectedSeverities,
  onSearchChange,
  onToggleStatus,
  onToggleSeverity,
  onClear,
}: IssueFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {/* Search */}
      <div className="min-w-60 flex-1">
        <Input
          placeholder="Search title or description…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-10"
        />
      </div>

      <FilterPopover
        title="Filter by status"
        buttonLabel="Status"
        selectedValues={selectedStatuses}
        options={STATUS_OPTIONS}
        onToggle={onToggleStatus}
      />

      <FilterPopover
        title="Filter by severity"
        buttonLabel="Severity"
        selectedValues={selectedSeverities}
        options={SEVERITY_OPTIONS}
        onToggle={onToggleSeverity}
      />

      {/* Clear Filters Button */}
      {hasFilters ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="h-10"
        >
          Clear all
        </Button>
      ) : null}
    </div>
  )
}
