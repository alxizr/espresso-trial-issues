import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"

import type { Issue } from "@workspace/types"
import { CreateIssueSchema, type CreateIssuePayload } from "@workspace/types"

import { useIssueMutations } from "@/hooks/use-issue-mutations"

const IssueFormSchema = CreateIssueSchema.extend({
  title: z.string().trim().min(1, "Title is required").max(255),
  description: z.string().trim().min(1, "Description is required"),
  site: z.string().trim().min(1, "Site / environment is required").max(100),
})

function getDefaultValues(issue?: Issue | null): CreateIssuePayload {
  if (!issue) {
    return {
      title: "",
      description: "",
      site: "",
      severity: "minor",
      status: "open",
    }
  }

  return {
    title: issue.title,
    description: issue.description,
    site: issue.site,
    severity: issue.severity,
    status: issue.status,
  }
}

export function useIssueFormController({
  issue,
  onSuccess,
}: {
  issue?: Issue | null
  onSuccess?: () => void
}) {
  const { create, update } = useIssueMutations()
  const form = useForm<CreateIssuePayload>({
    resolver: zodResolver(IssueFormSchema),
    defaultValues: getDefaultValues(issue),
  })
  const severity = useWatch({ control: form.control, name: "severity" })
  const status = useWatch({ control: form.control, name: "status" })
  const isEditing = Boolean(issue)
  const pending = create.isPending || update.isPending

  async function submit(values: CreateIssuePayload) {
    if (issue) {
      await update.mutateAsync({
        id: issue.id,
        data: {
          title: values.title,
          description: values.description,
          site: values.site,
          severity: values.severity,
          status: values.status,
        },
      })
    } else {
      await create.mutateAsync(values)
    }
    onSuccess?.()
  }

  return {
    form,
    isEditing,
    pending,
    severity,
    status,
    submit,
  }
}
