import { useAuth0 } from '@auth0/auth0-react'
import type { ReactNode } from 'react'
import { StatusBanner } from '../components/StatusBanner'

type RequireAuthProps = {
  children: ReactNode
}

export function RequireAuth({ children }: RequireAuthProps) {
  const { isAuthenticated, isLoading, error, loginWithRedirect } = useAuth0()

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
