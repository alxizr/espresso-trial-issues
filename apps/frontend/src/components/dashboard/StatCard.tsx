import type { LucideIcon } from "lucide-react"

import { Card, CardContent, CardHeader } from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"

type Props = {
  label: string
  count: number
  icon: LucideIcon
  accentClass: string
  iconClass: string
  loading?: boolean
}

export function StatCard({
  label,
  count,
  icon: Icon,
  accentClass,
  iconClass,
  loading,
}: Props) {
  return (
    <Card className={cn("border-l-4", accentClass)}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div />
        <Icon className={cn("h-5 w-5", iconClass)} />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="mb-2 h-8 w-16" />
        ) : (
          <div className="text-3xl font-bold tabular-nums">{count}</div>
        )}
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  )
}
