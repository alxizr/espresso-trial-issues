import { beforeEach, describe, expect, it } from "vitest"

import { useAppStore } from "./app.store"

describe("useAppStore", () => {
  beforeEach(() => {
    useAppStore.setState({ importJobId: null, importResult: null })
  })

  it("clears the previous import result when a new job starts", () => {
    useAppStore.getState().setImportResult({
      jobId: "old-job",
      state: "completed",
      processed: 10,
      total: 10,
      failed: 0,
      errors: [],
    })

    useAppStore.getState().setImportJobId("new-job")

    expect(useAppStore.getState().importJobId).toBe("new-job")
    expect(useAppStore.getState().importResult).toBeNull()
  })
})
