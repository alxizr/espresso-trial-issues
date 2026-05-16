import { z } from "zod"

export const SeveritySchema = z.enum(["minor", "major", "critical"])
export const StatusSchema = z.enum(["open", "in_progress", "resolved"])

export type Severity = z.infer<typeof SeveritySchema>
export type Status = z.infer<typeof StatusSchema>

export const IssueSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  site: z.string(),
  severity: SeveritySchema,
  status: StatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
})
export type Issue = z.infer<typeof IssueSchema>

export const CreateIssueSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().min(1, "Description is required"),
  site: z.string().max(100).default(""),
  severity: SeveritySchema,
  status: StatusSchema.default("open"),
})
export type CreateIssuePayload = {
  title: string
  description: string
  site: string
  severity: Severity
  status: Status
}

export const UpdateIssueSchema = CreateIssueSchema.partial()
export type UpdateIssuePayload = z.infer<typeof UpdateIssueSchema>

export const IssueFiltersSchema = z.object({
  search: z.string().optional(),
  status: StatusSchema.optional(),
  severity: SeveritySchema.optional(),
  site: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(["createdAt", "title", "severity", "status", "site"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
})
export type IssueFilters = z.infer<typeof IssueFiltersSchema>

export interface PaginatedIssues {
  data: Issue[]
  total: number
  page: number
  limit: number
}

export interface DashboardData {
  byStatus: Record<Status, number>
  bySeverity: Record<Severity, number>
  total: number
}

export const ImportJobStateSchema = z.enum([
  "waiting",
  "active",
  "completed",
  "failed",
  "delayed",
])
export type ImportJobState = z.infer<typeof ImportJobStateSchema>

export interface ImportJobError {
  row: number
  message: string
}

export interface ImportJobStatus {
  jobId: string
  state: ImportJobState
  processed: number
  total: number
  failed: number
  errors: ImportJobError[]
}
