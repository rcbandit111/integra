import { apiBaseUrl } from './apiBaseUrl.ts'

/** Backend host or origin. Protocol is added when it is missing. */
export const backendUrl = apiBaseUrl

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

export { apiUrl } from './apiBaseUrl.ts'
