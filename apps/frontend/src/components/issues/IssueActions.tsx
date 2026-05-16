import { useState } from "react"
import { CheckCircle2, Pencil, Trash2 } from "lucide-react"

import type { ReactNode } from "react"
import type { Issue } from "@workspace/types"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"

import { useIssueMutations } from "@/hooks/use-issue-mutations"

import { IssueSheet } from "./IssueSheet"

type IssueActionButtonProps = {
  label: string
  disabled: boolean
  icon: ReactNode
  onClick: () => void
}

function IssueActionButton({
  label,
  disabled,
  icon,
  onClick,
}: IssueActionButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={label}
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
            onClick={onClick}
            disabled={disabled}
          >
            {icon}
          </button>
        }
      />
      <TooltipContent>
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  )
}

function DeleteIssueDialog({
  issue,
  open,
  deleting,
  onOpenChange,
  onDelete,
}: {
  issue: Issue
  open: boolean
  deleting: boolean
  onOpenChange: (open: boolean) => void
  onDelete: () => void
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete issue?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete issue #{issue.id}: {issue.title}. This
            action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={onDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete issue"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function IssueActions({ issue }: { issue: Issue }) {
  const { remove, resolve } = useIssueMutations()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const resolvingThisIssue = resolve.isPending && resolve.variables === issue.id
  const deletingThisIssue = remove.isPending && remove.variables === issue.id

  function deleteIssue() {
    remove.mutate(issue.id, {
      onSuccess: () => setDeleteOpen(false),
    })
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <TooltipProvider>
          <IssueActionButton
            label={`Delete issue ${issue.id}`}
            disabled={resolvingThisIssue || deletingThisIssue}
            onClick={() => setDeleteOpen(true)}
            icon={
              <Trash2 className="h-4 w-4 text-red-600 hover:text-red-700 dark:text-red-500 dark:hover:text-red-400" />
            }
          />

          <IssueActionButton
            label={`Edit issue ${issue.id}`}
            disabled={resolvingThisIssue || deletingThisIssue}
            onClick={() => setEditOpen(true)}
            icon={
              <Pencil className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            }
          />

          {issue.status !== "resolved" ? (
            <IssueActionButton
              label={`Resolve issue ${issue.id}`}
              disabled={resolve.isPending || deletingThisIssue}
              onClick={() => resolve.mutate(issue.id)}
              icon={
                <CheckCircle2 className="h-4 w-4 text-green-600 hover:text-green-700 dark:text-green-500 dark:hover:text-green-400" />
              }
            />
          ) : null}
        </TooltipProvider>
      </div>
      <DeleteIssueDialog
        issue={issue}
        open={deleteOpen}
        deleting={deletingThisIssue}
        onOpenChange={setDeleteOpen}
        onDelete={deleteIssue}
      />
      <IssueSheet open={editOpen} onOpenChange={setEditOpen} issue={issue} />
    </>
  )
}
