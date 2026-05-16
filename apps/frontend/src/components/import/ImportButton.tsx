import { useRef } from "react"
import { useMutation } from "@tanstack/react-query"
import { Upload } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"

import { importApi } from "@/lib/api"
import { useAppStore } from "@/store/app.store"

export function ImportButton() {
  const inputRef = useRef<HTMLInputElement>(null)
  const activeJobId = useAppStore((s) => s.importJobId)
  const setJobId = useAppStore((s) => s.setImportJobId)
  const upload = useMutation({
    mutationFn: (file: File) => importApi.upload(file),
    onSuccess: ({ jobId }) => {
      setJobId(jobId)
      toast.success("CSV import started")
    },
  })

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (activeJobId) {
      toast.error(
        "Wait for the current import to finish before starting another."
      )
      return
    }
    try {
      await upload.mutateAsync(file)
    } catch {
      // The global mutation handler shows the request error.
    }
  }

  const disabled = upload.isPending || Boolean(activeJobId)

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(ev) => void onFile(ev)}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
      >
        <Upload className="mr-2 h-4 w-4" />
        {upload.isPending ? "Uploading..." : "Import CSV"}
      </Button>
    </>
  )
}
