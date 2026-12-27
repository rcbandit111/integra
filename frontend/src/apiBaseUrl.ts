/** Origin used for every Integra API request. */
export const apiBaseUrl = 'https://main-integra-be-peters-workspace.light-cloud.io'

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${apiBaseUrl}${normalizedPath}`
}
