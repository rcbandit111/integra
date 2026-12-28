import { Auth0Provider } from '@auth0/auth0-react'
import type { ReactNode } from 'react'
import {
  auth0AuthorizationParams,
  auth0Config,
  auth0Configured,
  auth0MissingMessage,
} from '../auth0Config'
import { StatusBanner } from '../components/StatusBanner'
import { AuthTokenBridge } from './AuthTokenBridge'
import { RequireAuth } from './RequireAuth'

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  if (!auth0Configured) {
    return (
      <section className="auth-screen">
        <div className="auth-card">
          <p className="eyebrow">Integra</p>
          <h1>Auth0 setup required</h1>
          <StatusBanner tone="error">{auth0MissingMessage()}</StatusBanner>
          <p className="muted">
            Create a Single Page Application and an API in Auth0, then set the{' '}
            <code>VITE_AUTH0_*</code> values in <code>src/apiBaseUrl.ts</code>. Add the same{' '}
            <code>VITE_AUTH0_REDIRECT_URI</code> to Auth0 Allowed Callback URLs, Logout URLs, and
            Web Origins.
          </p>
        </div>
      </section>
    )
  }

  return (
    <Auth0Provider
      domain={auth0Config.domain}
      clientId={auth0Config.clientId}
      authorizationParams={auth0AuthorizationParams}
      cacheLocation="localstorage"
      useRefreshTokens
    >
      <AuthTokenBridge />
      <RequireAuth>{children}</RequireAuth>
    </Auth0Provider>
  )
}
