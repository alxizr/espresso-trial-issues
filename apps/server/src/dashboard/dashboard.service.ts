import { Inject, Injectable } from "@nestjs/common"
import { count } from "drizzle-orm"

import type { DashboardData, Severity, Status } from "@workspace/types"
import { DRIZZLE_CLIENT } from "../database/database.module"
import type { DrizzleClient } from "../db"
import { issues } from "../db/schema"

@Injectable()
export class DashboardService {
  constructor(@Inject(DRIZZLE_CLIENT) private readonly db: DrizzleClient) {}

  async getDashboard(): Promise<DashboardData> {
    const [statusRows, severityRows] = await Promise.all([
      this.db.select({ status: issues.status, c: count() }).from(issues).groupBy(issues.status),
      this.db
        .select({ severity: issues.severity, c: count() })
        .from(issues)
        .groupBy(issues.severity),
    ])

    const byStatus: Record<Status, number> = {
      open: 0,
      in_progress: 0,
      resolved: 0,
    }
    const bySeverity: Record<Severity, number> = {
      minor: 0,
      major: 0,
      critical: 0,
    }

    for (const r of statusRows) {
      byStatus[r.status] = Number(r.c)
    }
    for (const r of severityRows) {
      bySeverity[r.severity] = Number(r.c)
    }

    return {
      byStatus,
      bySeverity,
      total: Object.values(byStatus).reduce((a, b) => a + b, 0),
    }
  }
}
