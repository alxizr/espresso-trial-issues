import { useMemo } from "react"
import { ArrowUpDown } from "lucide-react"
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"

import type { Header, SortingState } from "@tanstack/react-table"
import type { Issue } from "@workspace/types"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { cn } from "@workspace/ui/lib/utils"

import type { IssueSortBy, IssueSortOrder } from "@/types/issues"

import { getIssueColumns } from "./IssueColumns"

type Props = {
  data: Issue[] | undefined
  isLoading: boolean
  page?: number
  limit?: number
  sortBy?: IssueSortBy
  sortOrder?: IssueSortOrder
  onSortChange?: (
    sortBy: IssueSortBy | undefined,
    sortOrder: IssueSortOrder | undefined
  ) => void
}

function useIssuesTableSorting(
  sortBy: IssueSortBy | undefined,
  sortOrder: IssueSortOrder | undefined,
  onSortChange: Props["onSortChange"]
) {
  const sorting: SortingState = useMemo(() => {
    if (!sortBy || !sortOrder) return []
    return [{ id: sortBy, desc: sortOrder === "desc" }]
  }, [sortBy, sortOrder])

  function handleSortingChange(
    updater: SortingState | ((state: SortingState) => SortingState)
  ) {
    const nextSorting =
      typeof updater === "function" ? updater(sorting) : updater
    const firstSort = nextSorting[0]
    onSortChange?.(
      firstSort?.id as IssueSortBy | undefined,
      firstSort ? (firstSort.desc ? "desc" : "asc") : undefined
    )
  }

  return { sorting, handleSortingChange }
}

function IssuesTableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  )
}

function SortableHeaderCell({ header }: { header: Header<Issue, unknown> }) {
  return (
    <TableHead
      style={{ width: header.getSize() }}
      className={cn(
        "h-12 px-4 font-semibold",
        header.column.getCanSort() &&
          "cursor-pointer select-none hover:bg-muted/50"
      )}
    >
      {header.column.getCanSort() ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ml-3 h-8 w-full justify-start text-left font-normal hover:bg-transparent"
          onClick={() => header.column.toggleSorting()}
        >
          {flexRender(header.column.columnDef.header, header.getContext())}
          <ArrowUpDown
            className={cn(
              "ml-2 h-4 w-4 shrink-0 transition-opacity",
              header.column.getIsSorted() ? "opacity-100" : "opacity-0"
            )}
          />
        </Button>
      ) : (
        flexRender(header.column.columnDef.header, header.getContext())
      )}
    </TableHead>
  )
}

function EmptyIssuesRow({ colSpan }: { colSpan: number }) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="h-32 text-center">
        <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <ArrowUpDown className="h-8 w-8 opacity-50" />
          <p className="text-sm">
            No issues found. Try adjusting your filters.
          </p>
        </div>
      </TableCell>
    </TableRow>
  )
}

export function IssuesDataTable({
  data,
  isLoading,
  page = 1,
  limit = 20,
  sortBy,
  sortOrder,
  onSortChange,
}: Props) {
  const rowNumberOffset = (page - 1) * limit
  const columns = useMemo(
    () => getIssueColumns(rowNumberOffset),
    [rowNumberOffset]
  )
  const { sorting, handleSortingChange } = useIssuesTableSorting(
    sortBy,
    sortOrder,
    onSortChange
  )

  const table = useReactTable({
    data: data ?? [],
    columns,
    state: {
      sorting,
    },
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    enableSortingRemoval: true,
    sortDescFirst: false,
  })

  if (isLoading) {
    return <IssuesTableSkeleton />
  }

  return (
    <div className="rounded-md border bg-background">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <SortableHeaderCell key={header.id} header={header} />
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="group hover:bg-muted/50">
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-3 align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <EmptyIssuesRow colSpan={columns.length} />
          )}
        </TableBody>
      </Table>
    </div>
  )
}
