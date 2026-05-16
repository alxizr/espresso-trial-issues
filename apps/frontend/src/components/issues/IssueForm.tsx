import { FileText, MapPin } from "lucide-react"

import type { Issue } from "@workspace/types"
import {
  IssueSubmitButton,
  IssueTextareaField,
  IssueTextField,
  SeveritySelector,
  StatusSelector,
} from "@/components/issues/IssueFormControls"
import { useIssueFormController } from "@/hooks/use-issue-form-controller"

type Props = {
  issue?: Issue | null
  onSuccess?: () => void
}

export function IssueForm({ issue, onSuccess }: Props) {
  const { form, isEditing, pending, severity, status, submit } =
    useIssueFormController({ issue, onSuccess })

  return (
    <form
      onSubmit={form.handleSubmit(submit)}
      className="space-y-7 rounded-md border border-border bg-background/80 p-6 shadow-sm ring-1 ring-border/70"
    >
      <IssueTextField
        name="title"
        label="Title"
        placeholder="Brief summary of the issue"
        icon={FileText}
        register={form.register}
        error={form.formState.errors.title}
      />

      <IssueTextareaField
        register={form.register}
        error={form.formState.errors.description}
      />

      <IssueTextField
        name="site"
        label="Site / Environment"
        placeholder="e.g., Production, Staging, Site A"
        icon={MapPin}
        register={form.register}
        error={form.formState.errors.site}
      />

      <SeveritySelector
        value={severity}
        onChange={(value) => form.setValue("severity", value)}
        error={form.formState.errors.severity}
      />

      {/* Status Field (only for editing) */}
      {isEditing && (
        <StatusSelector
          value={status}
          onChange={(value) => form.setValue("status", value)}
          error={form.formState.errors.status}
        />
      )}

      <IssueSubmitButton isEditing={isEditing} pending={pending} />
    </form>
  )
}
