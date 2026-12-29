import { Auth0Provider, useAuth0 } from '@auth0/auth0-react'
import { useEffect, type ReactNode } from 'react'
import {
  AUTH0_AUDIENCE,
  AUTH0_CLIENT_ID,
  AUTH0_DOMAIN,
  AUTH0_REDIRECT_URI,
} from '../apiBaseUrl'
import { setAccessTokenGetter } from '../api/client'
import { StatusBanner } from '../components/StatusBanner'

const authorizationParams = {
  redirect_uri: AUTH0_REDIRECT_URI,
  audience: AUTH0_AUDIENCE,
}

type AuthProviderProps = {
  children: ReactNode
}

function AuthGate({ children }: AuthProviderProps) {
  const { getAccessTokenSilently, isAuthenticated, isLoading, error, loginWithRedirect } =
    useAuth0()

  useEffect(() => {
    if (!isAuthenticated) {
      setAccessTokenGetter(null)
      return
    }

    setAccessTokenGetter(async () => {
      const token = await getAccessTokenSilently({
        authorizationParams: { audience: AUTH0_AUDIENCE },
      })
      if (!token) {
        throw new Error('Auth0 did not return an access token')
      }
      return token
    })

    return () => setAccessTokenGetter(null)
  }, [getAccessTokenSilently, isAuthenticated])

  if (isLoading) {
    return (
      <section className="auth-screen">
        <StatusBanner tone="info">Checking sign-in…</StatusBanner>
      </section>
    )
  }

  if (error) {
    return (
      <section className="auth-screen">
        <StatusBanner tone="error">{error.message}</StatusBanner>
        <button type="button" className="button" onClick={() => void loginWithRedirect()}>
          Try again
        </button>
      </section>
    )
  }

  if (!isAuthenticated) {
    return (
      <section className="auth-screen">
        <div className="auth-card">
          <p className="eyebrow">Integra</p>
          <h1>Sign in</h1>
          <p>Use Auth0 to open the Integra web console.</p>
          <button type="button" className="button" onClick={() => void loginWithRedirect()}>
            Log in
          </button>
        </div>
      </section>
    )
  }

  return children
}

export function AuthProvider({ children }: AuthProviderProps) {
  return (
    <Auth0Provider
      domain={AUTH0_DOMAIN}
      clientId={AUTH0_CLIENT_ID}
      authorizationParams={authorizationParams}
      cacheLocation="localstorage"
      useRefreshTokens
    >
      <AuthGate>{children}</AuthGate>
    </Auth0Provider>
  )
}
