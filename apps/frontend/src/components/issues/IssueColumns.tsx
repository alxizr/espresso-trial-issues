import type { ColumnDef } from "@tanstack/react-table"
import { format, parseISO } from "date-fns"

import type { Issue, Severity, Status } from "@workspace/types"

import { IssueActions } from "./IssueActions"
import { SeverityBadge } from "./SeverityBadge"
import { StatusBadge } from "./StatusBadge"

export function getIssueColumns(rowNumberOffset: number): ColumnDef<Issue>[] {
  return [
    {
      id: "rowNumber",
      header: "#",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.index + rowNumberOffset + 1}
        </span>
      ),
      enableSorting: false,
      size: 70,
    },
    {
      accessorKey: "id",
      header: "Issue ID",
      cell: ({ row }) => (
        <span className="text-sm font-medium text-muted-foreground">
          {row.getValue("id")}
        </span>
      ),
      size: 120,
    },
    ...issueColumns,
  ]
}

const issueColumns: ColumnDef<Issue>[] = [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => (
      <div
        className="max-w-[280px] truncate font-medium"
        title={row.getValue("title") as string}
      >
        {row.getValue("title") as string}
      </div>
    ),
    size: 280,
  },
  {
    accessorKey: "site",
    header: "Site",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {(row.getValue("site") as string) || "—"}
      </span>
    ),
    size: 120,
  },
  {
    accessorKey: "severity",
    header: "Severity",
    cell: ({ row }) => (
      <SeverityBadge severity={row.getValue("severity") as Severity} />
    ),
    size: 100,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge status={row.getValue("status") as Status} />
    ),
    size: 110,
  },
  {
    accessorKey: "createdAt",
    header: () => <span className="whitespace-nowrap">Created</span>,
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {format(parseISO(row.getValue("createdAt")), "MMM dd, yyyy")}
      </span>
    ),
    size: 130,
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => <IssueActions issue={row.original} />,
    size: 140,
  },
]
