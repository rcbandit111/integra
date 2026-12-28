import {
  VITE_AUTH0_AUDIENCE,
  VITE_AUTH0_CLIENT_ID,
  VITE_AUTH0_DOMAIN,
} from './apiBaseUrl'

/** Auth0 SPA settings from `apiBaseUrl.ts`. */

const domain = VITE_AUTH0_DOMAIN.trim()
const clientId = VITE_AUTH0_CLIENT_ID.trim()
const audience = VITE_AUTH0_AUDIENCE.trim()

export const auth0Config = {
  domain,
  clientId,
  audience,
}

export const auth0Configured =
  domain !== '' && clientId !== '' && audience !== ''

export const auth0AuthorizationParams = {
  redirect_uri: typeof window !== 'undefined' ? window.location.origin : '',
  audience,
}

export function auth0MissingMessage(): string {
  const missing = (
    [
      ['VITE_AUTH0_DOMAIN', domain],
      ['VITE_AUTH0_CLIENT_ID', clientId],
      ['VITE_AUTH0_AUDIENCE', audience],
    ] as const
  )
    .filter(([, value]) => value === '')
    .map(([name]) => name)

  return `Auth0 is not configured. Set ${missing.join(', ')} in src/apiBaseUrl.ts.`
}
