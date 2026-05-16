import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Clock,
  RefreshCw,
  Siren,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

import { StatCard } from "@/components/dashboard/StatCard"
import { useDashboard } from "@/hooks/use-dashboard"

type StatConfig = {
  label: string
  count: number
  icon: LucideIcon
  accentClass: string
  iconClass: string
}

function DashboardHeader({
  isFetching,
  onRefresh,
}: {
  isFetching: boolean
  onRefresh: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your issues</p>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onRefresh}>
        <RefreshCw
          className={isFetching ? "mr-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4"}
        />
        Refresh
      </Button>
    </div>
  )
}

function DashboardErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-destructive">
          Could not load dashboard counts. Check your connection and try again.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      </div>
    </div>
  )
}

function StatSection({
  title,
  stats,
  loading,
}: {
  title: string
  stats: StatConfig[]
  loading: boolean
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} loading={loading} />
        ))}
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { data, isLoading, isError, refetch, isFetching } = useDashboard()
  const statusStats: StatConfig[] = [
    {
      label: "Open",
      count: data?.byStatus.open ?? 0,
      icon: Circle,
      accentClass: "border-l-blue-500",
      iconClass: "text-blue-500",
    },
    {
      label: "In progress",
      count: data?.byStatus.in_progress ?? 0,
      icon: Clock,
      accentClass: "border-l-violet-500",
      iconClass: "text-violet-500",
    },
    {
      label: "Resolved",
      count: data?.byStatus.resolved ?? 0,
      icon: CheckCircle2,
      accentClass: "border-l-emerald-500",
      iconClass: "text-emerald-500",
    },
  ]
  const severityStats: StatConfig[] = [
    {
      label: "Minor",
      count: data?.bySeverity.minor ?? 0,
      icon: AlertTriangle,
      accentClass: "border-l-amber-500",
      iconClass: "text-amber-500",
    },
    {
      label: "Major",
      count: data?.bySeverity.major ?? 0,
      icon: AlertTriangle,
      accentClass: "border-l-orange-500",
      iconClass: "text-orange-500",
    },
    {
      label: "Critical",
      count: data?.bySeverity.critical ?? 0,
      icon: Siren,
      accentClass: "border-l-red-500",
      iconClass: "text-red-500",
    },
  ]

  return (
    <div className="space-y-8">
      <DashboardHeader
        isFetching={isFetching}
        onRefresh={() => void refetch()}
      />

      {isError ? <DashboardErrorBanner onRetry={() => void refetch()} /> : null}

      <StatSection title="By status" stats={statusStats} loading={isLoading} />
      <StatSection
        title="By severity"
        stats={severityStats}
        loading={isLoading}
      />

      {/* Total */}
      <div className="border-t pt-6">
        <p className="text-sm text-muted-foreground">
          Total issues:{" "}
          <span className="font-semibold text-foreground">
            {data?.total ?? 0}
          </span>
        </p>
      </div>
    </div>
  )
}
