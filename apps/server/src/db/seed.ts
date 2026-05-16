import { readFileSync } from "fs"
import path from "path"
import { parse } from "csv-parse/sync"
import { count } from "drizzle-orm"
import { config as loadEnv } from "dotenv"

import { createDrizzleClient } from "./index"
import { issues } from "./schema"
import { CreateIssueSchema } from "@workspace/types"

loadEnv({ path: path.join(__dirname, "../../.env") })

async function main() {
  if (process.env.NODE_ENV === "production") {
    console.error("Seed refused in production")
    process.exit(1)
  }

  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error("DATABASE_URL is required")
    process.exit(1)
  }

  const csvPath = path.resolve(__dirname, "../../../..", "issues.csv")
  const raw = readFileSync(csvPath, "utf8")
  const rows = parse(raw, { columns: true, skip_empty_lines: true, trim: true, bom: true }) as Record<
    string,
    unknown
  >[]

  const db = createDrizzleClient(databaseUrl)

  await db.delete(issues)

  const inserts: (typeof issues.$inferInsert)[] = []
  for (const row of rows) {
    const parsed = CreateIssueSchema.safeParse(row)
    if (!parsed.success) {
      console.error("Invalid CSV row:", row, parsed.error.flatten())
      process.exit(1)
    }
    const d = parsed.data
    inserts.push({
      title: d.title,
      description: d.description,
      site: d.site ?? "",
      severity: d.severity,
      status: d.status ?? "open",
      createdAt: row.createdAt ? new Date(String(row.createdAt)) : new Date(),
      updatedAt: new Date(),
    } as never)
  }

  if (inserts.length) {
    await db.insert(issues).values(inserts as never)
  }

  const [row] = await db.select({ c: count() }).from(issues)
  console.log(`Seeded ${Number(row.c)} issues from ${csvPath}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
