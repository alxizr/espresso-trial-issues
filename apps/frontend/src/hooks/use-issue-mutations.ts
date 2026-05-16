import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"

import type { CreateIssuePayload, UpdateIssuePayload } from "@workspace/types"

import { issuesApi } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { queryKeys } from "@/lib/query-keys"

export function useIssueMutations() {
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.issues.all() })
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all() })
  }

  const create = useMutation({
    mutationFn: (body: CreateIssuePayload) => issuesApi.create(body),
    onSuccess: () => {
      invalidate()
      toast.success("Issue created")
    },
  })

  const update = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateIssuePayload }) =>
      issuesApi.update(id, data),
    onSuccess: () => {
      invalidate()
      toast.success("Issue updated")
    },
  })

  const remove = useMutation({
    mutationFn: (id: number) => issuesApi.remove(id),
    onSuccess: () => {
      invalidate()
      toast.success("Issue deleted")
    },
  })

  const resolve = useMutation({
    mutationFn: (id: number) => issuesApi.resolve(id),
    onSuccess: () => {
      invalidate()
      toast.success("Issue resolved")
    },
  })

  return { create, update, remove, resolve }
}
