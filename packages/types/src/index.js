"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportJobStateSchema = exports.IssueFiltersSchema = exports.UpdateIssueSchema = exports.CreateIssueSchema = exports.IssueSchema = exports.StatusSchema = exports.SeveritySchema = void 0;
const zod_1 = require("zod");
exports.SeveritySchema = zod_1.z.enum(["minor", "major", "critical"]);
exports.StatusSchema = zod_1.z.enum(["open", "in_progress", "resolved"]);
exports.IssueSchema = zod_1.z.object({
    id: zod_1.z.number(),
    title: zod_1.z.string(),
    description: zod_1.z.string(),
    site: zod_1.z.string(),
    severity: exports.SeveritySchema,
    status: exports.StatusSchema,
    createdAt: zod_1.z.string(),
    updatedAt: zod_1.z.string(),
});
exports.CreateIssueSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, "Title is required").max(255),
    description: zod_1.z.string().min(1, "Description is required"),
    site: zod_1.z.string().max(100).default(""),
    severity: exports.SeveritySchema,
    status: exports.StatusSchema.default("open"),
});
exports.UpdateIssueSchema = exports.CreateIssueSchema.partial();
exports.IssueFiltersSchema = zod_1.z.object({
    search: zod_1.z.string().optional(),
    status: exports.StatusSchema.optional(),
    severity: exports.SeveritySchema.optional(),
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(20),
});
exports.ImportJobStateSchema = zod_1.z.enum([
    "waiting",
    "active",
    "completed",
    "failed",
    "delayed",
]);
//# sourceMappingURL=index.js.map