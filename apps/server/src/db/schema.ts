import { pgEnum, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core"

export const severityEnum = pgEnum("severity", ["minor", "major", "critical"])
export const statusEnum = pgEnum("status", ["open", "in_progress", "resolved"])

export const issues = pgTable("issues", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  site: varchar("site", { length: 100 }).notNull().default(""),
  severity: severityEnum("severity").notNull(),
  status: statusEnum("status").notNull().default("open"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
})

export type IssueRecord = typeof issues.$inferSelect
export type NewIssueRecord = typeof issues.$inferInsert
