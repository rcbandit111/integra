/** Origin used for every Integra API request. */
export const apiBaseUrl = 'https://api-keys-integra-be-peters-workspace.light-cloud.io'
export const VITE_AUTH0_DOMAIN = 'dev-vgks58ioiihje82h.us.auth0.com'
export const VITE_AUTH0_CLIENT_ID = 'SO3weCwVrHnaCVeU86kfoCHWirsL5PKd'
/**
 * Auth0 API Identifier. Create this exact value in Auth0 → Applications → APIs
 * (Create API → Identifier). It is not created automatically from apiBaseUrl.
 */
export const VITE_AUTH0_AUDIENCE = 'https://api-keys-integra-be-peters-workspace.light-cloud.io'
/** Must match an Allowed Callback / Logout / Web Origin URL in the Auth0 SPA settings. */
export const VITE_AUTH0_REDIRECT_URI =
  'https://api-keys-integra-fe-peters-workspace.light-cloud.io'

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${apiBaseUrl}${normalizedPath}`
}
