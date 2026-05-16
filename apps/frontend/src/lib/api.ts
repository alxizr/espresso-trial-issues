import type {
  CreateIssuePayload,
  DashboardData,
  ImportJobStatus,
  Issue,
  PaginatedIssues,
  UpdateIssuePayload,
} from "@workspace/types"

import type { IssueListFilters } from "@/types/issues"

import { api } from "./axios"

export type AppImportJobStatus = ImportJobStatus & {
  failedReason?: string
}

export const issuesApi = {
  async list(filters: IssueListFilters): Promise<PaginatedIssues> {
    const { data } = await api.get<PaginatedIssues>("/issues", {
      params: {
        search: filters.search,
        status: filters.status?.join(","),
        severity: filters.severity?.join(","),
        site: filters.site,
        page: filters.page,
        limit: filters.limit,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      },
    })
    return data
  },

  async create(body: CreateIssuePayload): Promise<Issue> {
    const { data } = await api.post<Issue>("/issues", body)
    return data
  },

  async update(id: number, body: UpdateIssuePayload): Promise<Issue> {
    const { data } = await api.patch<Issue>(`/issues/${id}`, body)
    return data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/issues/${id}`)
  },

  async resolve(id: number): Promise<Issue> {
    const { data } = await api.patch<Issue>(`/issues/${id}/resolve`)
    return data
  },
}

export const dashboardApi = {
  async get(): Promise<DashboardData> {
    const { data } = await api.get<DashboardData>("/dashboard")
    return data
  },
}

export const importApi = {
  async upload(file: File): Promise<{ jobId: string }> {
    const form = new FormData()
    form.append("file", file)
    const { data } = await api.post<{ jobId: string }>("/issues/import", form)
    return data
  },

  async status(jobId: string): Promise<AppImportJobStatus> {
    const { data } = await api.get<AppImportJobStatus>(
      `/issues/import/${jobId}`
    )
    return data
  },
}
