import { describe, expect, it } from "vitest"

import { getSafeInternalRedirect } from "./redirect"

describe("getSafeInternalRedirect", () => {
  it("allows internal app paths and rejects external redirects", () => {
    expect(getSafeInternalRedirect("/issues?status=open")).toBe(
      "/issues?status=open"
    )
    expect(getSafeInternalRedirect("https://example.com")).toBeUndefined()
    expect(getSafeInternalRedirect("//example.com")).toBeUndefined()
  })
})
