export type Diagnostic = {
  id: string
  kind: 'error' | 'rejection'
  time: number
  message: string
}

const key = 'jobs.uni.shell.diagnostics.v1'
const limit = 24

export function readDiagnostics(): Diagnostic[] {
  try {
    const value: unknown = uni.getStorageSync(key)
    if (!Array.isArray(value)) return []
    return value.filter((entry): entry is Diagnostic =>
      entry && typeof entry.id === 'string' && typeof entry.message === 'string'
      && Number.isFinite(entry.time) && (entry.kind === 'error' || entry.kind === 'rejection'),
    ).slice(0, limit)
  } catch {
    return []
  }
}

export function saveDiagnostic(kind: Diagnostic['kind'], reason: unknown) {
  const detail = reason instanceof Error ? reason.message : reason
  if (typeof detail !== 'string' || !detail.trim()) return
  const message = detail.trim().split('\n')[0].slice(0, 600)
  const time = Date.now()
  const previous = readDiagnostics()
  if (previous[0]?.message === message && time - previous[0].time < 1000) return
  const id = `${time}-${Math.random().toString(36).slice(2, 8)}`
  try {
    uni.setStorageSync(key, [{ id, kind, time, message }, ...previous].slice(0, limit))
  } catch {
    // Recording a runtime error must not trigger another one when storage is unavailable.
  }
}

export function clearDiagnostics() {
  try {
    uni.removeStorageSync(key)
    return true
  } catch {
    return false
  }
}
