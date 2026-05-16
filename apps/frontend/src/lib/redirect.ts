export function getSafeInternalRedirect(value: string | null | undefined) {
  if (!value) return undefined

  if (!value.startsWith("/") || value.startsWith("//")) {
    return undefined
  }

  return value
}
