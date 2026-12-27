/** Backend host or origin. Protocol is added when it is missing. */
export const backendUrl = 'main-integra-peters-workspace.light-cloud.io'

export function resolveBackendUrl(url: string = backendUrl): string {
  const trimmed = url.trim().replace(/\/+$/, '')
  if (!trimmed) {
    throw new Error('backendUrl is empty')
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(trimmed)) {
    return `http://${trimmed}`
  }
  return `https://${trimmed}`
}

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${resolveBackendUrl()}${normalizedPath}`
}
