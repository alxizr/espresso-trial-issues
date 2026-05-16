import { useEffect } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Progress } from "@workspace/ui/components/progress"

import { useImportStatus } from "@/hooks/use-import-status"
import { queryClient } from "@/lib/query-client"
import { queryKeys } from "@/lib/query-keys"
import { useAppStore } from "@/store/app.store"

export function ImportProgress() {
  const jobId = useAppStore((s) => s.importJobId)
  const clear = useAppStore((s) => s.clearImportJob)
  const importResult = useAppStore((s) => s.importResult)
  const setImportResult = useAppStore((s) => s.setImportResult)
  const clearImportResult = useAppStore((s) => s.clearImportResult)
  const { data, isFetching } = useImportStatus(jobId)

  useEffect(() => {
    if (!data) return
    if (data.state === "completed") {
      void queryClient.invalidateQueries({ queryKey: queryKeys.issues.all() })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all(),
      })
      toast.success("Import completed")
      setImportResult(data)
      clear()
    }
    if (data.state === "failed") {
      toast.error(data.failedReason ?? "Import failed")
      setImportResult(data)
      clear()
    }
  }, [data, clear, setImportResult])

  const status = data ?? importResult
  if (!status) return null

  const isTerminal = status.state === "completed" || status.state === "failed"
  const pct = status.total
    ? Math.round((status.processed / status.total) * 100)
    : 0

  return (
    <div className="mb-4 rounded-lg border bg-muted/40 p-3 text-sm">
      <div className="mb-2 flex items-center justify-between">
        <span>
          {status.state === "completed"
            ? "CSV import completed"
            : status.state === "failed"
              ? "CSV import failed"
              : "Importing CSV..."}
        </span>
        <div className="flex items-center gap-2">
          {isFetching && !isTerminal ? (
            <span className="text-muted-foreground">Updating</span>
          ) : null}
          {isTerminal ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearImportResult}
            >
              Dismiss
            </Button>
          ) : null}
        </div>
      </div>
      <Progress value={pct} />
      <p className="mt-2 text-xs text-muted-foreground">
        {status.processed} / {status.total || "?"} rows · {status.failed} failed
        · {status.state}
      </p>
      {status.failedReason ? (
        <p className="mt-2 text-xs text-destructive">{status.failedReason}</p>
      ) : null}
      {status.errors.length ? (
        <ul className="mt-2 max-h-24 list-disc overflow-auto pl-4 text-xs text-destructive">
          {status.errors.slice(0, 8).map((err, i) => (
            <li key={i}>
              Row {err.row}: {err.message}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
