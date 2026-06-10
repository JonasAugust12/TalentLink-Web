export function getSafeReturnPath(value: string | null | undefined, fallback = '/'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('://')) {
    return fallback
  }

  return value
}

export function buildLoginHref(returnPath: string): string {
  return `/auth/login?returnTo=${encodeURIComponent(getSafeReturnPath(returnPath, '/'))}`
}
