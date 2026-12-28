import { useAuth0 } from '@auth0/auth0-react'
import { useEffect } from 'react'
import { auth0AuthorizationParams } from '../auth0Config'
import { setAccessTokenGetter } from './accessToken'

/** Registers Auth0 access-token retrieval for `apiRequest`. */
export function AuthTokenBridge() {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0()

  useEffect(() => {
    if (!isAuthenticated) {
      setAccessTokenGetter(null)
      return
    }

    setAccessTokenGetter(async () => {
      const token = await getAccessTokenSilently({
        authorizationParams: {
          audience: auth0AuthorizationParams.audience,
        },
      })
      if (!token) {
        throw new Error('Auth0 did not return an access token')
      }
      return token
    })

    return () => setAccessTokenGetter(null)
  }, [getAccessTokenSilently, isAuthenticated])

  return null
}
