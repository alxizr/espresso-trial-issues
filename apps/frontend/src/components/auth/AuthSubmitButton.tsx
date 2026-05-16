import { Loader2 } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

export function AuthSubmitButton({
  children,
  submitting,
}: {
  children: string
  submitting: boolean
}) {
  return (
    <Button type="submit" className="w-full" disabled={submitting}>
      {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {children}
    </Button>
  )
}
