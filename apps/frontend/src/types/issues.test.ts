import { describe, expect, it } from "vitest"

import { isStatus, parseFilterValues } from "./issues"

describe("issue filter helpers", () => {
  it("parses unique allowed filter values and drops invalid values", () => {
    expect(parseFilterValues("open,bad,resolved,open", isStatus)).toEqual([
      "open",
      "resolved",
    ])
  })
})
