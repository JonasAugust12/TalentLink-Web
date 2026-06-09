export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

export function unwrapApiData<T>(payload: unknown): T {
  if (isRecord(payload) && 'data' in payload && payload.data !== undefined) {
    return payload.data as T
  }
  return payload as T
}
