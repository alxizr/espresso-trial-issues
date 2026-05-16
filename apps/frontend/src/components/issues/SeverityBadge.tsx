import type { Severity } from "@workspace/types"
import { cn } from "@workspace/ui/lib/utils"

const config: Record<Severity, { label: string; className: string }> = {
  minor: {
    label: "Minor",
    className:
      "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100",
  },
  major: {
    label: "Major",
    className:
      "border-orange-200 bg-orange-50 text-orange-900 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-100",
  },
  critical: {
    label: "Critical",
    className:
      "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100",
  },
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, className } = config[severity]
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        className
      )}
    >
      {label}
    </span>
  )
}
