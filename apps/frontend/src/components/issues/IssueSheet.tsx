import type { Issue } from "@workspace/types"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"

import { IssueForm } from "./IssueForm"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  issue?: Issue | null
}

export function IssueSheet({ open, onOpenChange, issue }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex h-full w-full max-w-2xl flex-col"
      >
        <SheetHeader className="shrink-0">
          <SheetTitle>{issue ? "Edit Issue" : "New Issue"}</SheetTitle>
          <SheetDescription>
            {issue
              ? "Update the issue details below."
              : "Fill in the details to create a new issue."}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">
          <IssueForm
            issue={issue}
            onSuccess={() => {
              onOpenChange(false)
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  )
}
