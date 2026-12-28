import {
  VITE_AUTH0_AUDIENCE,
  VITE_AUTH0_CLIENT_ID,
  VITE_AUTH0_DOMAIN,
  VITE_AUTH0_REDIRECT_URI,
} from './apiBaseUrl'

/** Auth0 SPA settings from `apiBaseUrl.ts`. */

const domain = VITE_AUTH0_DOMAIN.trim()
const clientId = VITE_AUTH0_CLIENT_ID.trim()
const audience = VITE_AUTH0_AUDIENCE.trim()
const redirectUri = VITE_AUTH0_REDIRECT_URI.trim()

export const auth0Config = {
  domain,
  clientId,
  audience,
  redirectUri,
}

export const auth0Configured =
  domain !== '' && clientId !== '' && audience !== '' && redirectUri !== ''

export const auth0AuthorizationParams = {
  redirect_uri: redirectUri,
  audience,
}

export function auth0MissingMessage(): string {
  const missing = (
    [
      ['VITE_AUTH0_DOMAIN', domain],
      ['VITE_AUTH0_CLIENT_ID', clientId],
      ['VITE_AUTH0_AUDIENCE', audience],
      ['VITE_AUTH0_REDIRECT_URI', redirectUri],
    ] as const
  )
    .filter(([, value]) => value === '')
    .map(([name]) => name)

  return `Auth0 is not configured. Set ${missing.join(', ')} in src/apiBaseUrl.ts.`
}
