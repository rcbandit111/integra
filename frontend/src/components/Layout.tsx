import { useAuth0 } from '@auth0/auth0-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { AUTH0_REDIRECT_URI } from '../apiBaseUrl'

const links = [
  { to: '/', label: 'Overview', end: true },
  { to: '/signups', label: 'Signups' },
  { to: '/leads', label: 'Leads' },
  { to: '/clients', label: 'Clients' },
  { to: '/onboardings', label: 'Onboarding' },
  { to: '/sales-requests', label: 'Sales requests' },
  { to: '/partnership-requests', label: 'Partnership requests' },
]

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth0()

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="brand">
          <img src="/favicon.svg" alt="" />
          <span>Integra</span>
        </div>
        <nav className="nav" aria-label="Main">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <nav className="nav nav-footer" aria-label="Help">
          <NavLink
            to="/api-keys"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={() => setMenuOpen(false)}
          >
            API Keys
          </NavLink>
          <NavLink
            to="/help"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={() => setMenuOpen(false)}
          >
            Help center
          </NavLink>
          <div className="auth-user">
            <span className="auth-user-name" title={user?.email ?? undefined}>
              {user?.name ?? user?.email ?? 'Signed in'}
            </span>
            <button
              type="button"
              className="nav-link auth-logout"
              onClick={() =>
                logout({
                  logoutParams: { returnTo: AUTH0_REDIRECT_URI },
                })
              }
            >
              Log out
            </button>
          </div>
        </nav>
      </aside>

      <div className="content">
        <header className="topbar">
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            Menu
          </button>
          <p>Connected to the Integra /web API</p>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
