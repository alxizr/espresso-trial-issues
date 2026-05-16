import { z } from "zod";
export declare const SeveritySchema: z.ZodEnum<["minor", "major", "critical"]>;
export declare const StatusSchema: z.ZodEnum<["open", "in_progress", "resolved"]>;
export type Severity = z.infer<typeof SeveritySchema>;
export type Status = z.infer<typeof StatusSchema>;
export declare const IssueSchema: z.ZodObject<{
    id: z.ZodNumber;
    title: z.ZodString;
    description: z.ZodString;
    site: z.ZodString;
    severity: z.ZodEnum<["minor", "major", "critical"]>;
    status: z.ZodEnum<["open", "in_progress", "resolved"]>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status?: "open" | "in_progress" | "resolved";
    id?: number;
    title?: string;
    description?: string;
    site?: string;
    severity?: "minor" | "major" | "critical";
    createdAt?: string;
    updatedAt?: string;
}, {
    status?: "open" | "in_progress" | "resolved";
    id?: number;
    title?: string;
    description?: string;
    site?: string;
    severity?: "minor" | "major" | "critical";
    createdAt?: string;
    updatedAt?: string;
}>;
export type Issue = z.infer<typeof IssueSchema>;
export declare const CreateIssueSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    site: z.ZodDefault<z.ZodString>;
    severity: z.ZodEnum<["minor", "major", "critical"]>;
    status: z.ZodDefault<z.ZodEnum<["open", "in_progress", "resolved"]>>;
}, "strip", z.ZodTypeAny, {
    status?: "open" | "in_progress" | "resolved";
    title?: string;
    description?: string;
    site?: string;
    severity?: "minor" | "major" | "critical";
}, {
    status?: "open" | "in_progress" | "resolved";
    title?: string;
    description?: string;
    site?: string;
    severity?: "minor" | "major" | "critical";
}>;
export type CreateIssuePayload = {
    title: string;
    description: string;
    site: string;
    severity: Severity;
    status: Status;
};
export declare const UpdateIssueSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    site: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    severity: z.ZodOptional<z.ZodEnum<["minor", "major", "critical"]>>;
    status: z.ZodOptional<z.ZodDefault<z.ZodEnum<["open", "in_progress", "resolved"]>>>;
}, "strip", z.ZodTypeAny, {
    status?: "open" | "in_progress" | "resolved";
    title?: string;
    description?: string;
    site?: string;
    severity?: "minor" | "major" | "critical";
}, {
    status?: "open" | "in_progress" | "resolved";
    title?: string;
    description?: string;
    site?: string;
    severity?: "minor" | "major" | "critical";
}>;
export type UpdateIssuePayload = z.infer<typeof UpdateIssueSchema>;
export declare const IssueFiltersSchema: z.ZodObject<{
    search: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["open", "in_progress", "resolved"]>>;
    severity: z.ZodOptional<z.ZodEnum<["minor", "major", "critical"]>>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    status?: "open" | "in_progress" | "resolved";
    severity?: "minor" | "major" | "critical";
    page?: number;
    limit?: number;
}, {
    search?: string;
    status?: "open" | "in_progress" | "resolved";
    severity?: "minor" | "major" | "critical";
    page?: number;
    limit?: number;
}>;
export type IssueFilters = z.infer<typeof IssueFiltersSchema>;
export interface PaginatedIssues {
    data: Issue[];
    total: number;
    page: number;
    limit: number;
}
export interface DashboardData {
    byStatus: Record<Status, number>;
    bySeverity: Record<Severity, number>;
    total: number;
}
export declare const ImportJobStateSchema: z.ZodEnum<["waiting", "active", "completed", "failed", "delayed"]>;
export type ImportJobState = z.infer<typeof ImportJobStateSchema>;
export interface ImportJobError {
    row: number;
    message: string;
}
export interface ImportJobStatus {
    jobId: string;
    state: ImportJobState;
    processed: number;
    total: number;
    failed: number;
    errors: ImportJobError[];
}
