import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

export function createDrizzleClient(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  })
  return drizzle(pool, {
    schema,
    logger: process.env.NODE_ENV === "development",
  })
}

export type DrizzleClient = ReturnType<typeof createDrizzleClient>
