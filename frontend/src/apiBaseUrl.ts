export const apiBaseUrl = 'https://api-keys-integra-be-peters-workspace.light-cloud.io'

export const AUTH0_DOMAIN = 'dev-vgks58ioiihje82h.us.auth0.com'
export const AUTH0_CLIENT_ID = 'SO3weCwVrHnaCVeU86kfoCHWirsL5PKd'
export const AUTH0_AUDIENCE = 'https://api-keys-integra-be-peters-workspace.light-cloud.io'
export const AUTH0_REDIRECT_URI = 'https://api-keys-integra-fe-peters-workspace.light-cloud.io'

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${apiBaseUrl}${normalizedPath}`
}

/** Normalize a backend host/origin for the Vite/Docker proxy. */
export function resolveBackendUrl(url: string = apiBaseUrl): string {
  const trimmed = url.trim().replace(/\/+$/, '')
  if (!trimmed) {
    throw new Error('apiBaseUrl is empty')
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(trimmed)) {
    return `http://${trimmed}`
  }
  return `https://${trimmed}`
}
