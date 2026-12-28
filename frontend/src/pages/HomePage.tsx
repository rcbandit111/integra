import { Link } from 'react-router-dom'
import {
  apiKeysApi,
  clientsApi,
  leadsApi,
  onboardingsApi,
  partnershipRequestsApi,
  salesRequestsApi,
  signupsApi,
} from '../api/resources'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'
import { formatDate, fullName } from '../utils/format'

export function HomePage() {
  const { data, error, loading, reload } = useAsync(async () => {
    const [signups, leads, clients, onboardings, salesRequests, partnershipRequests, apiKeys] =
      await Promise.all([
        signupsApi.list({ limit: 100 }),
        leadsApi.list({ limit: 100 }),
        clientsApi.list({ limit: 100 }),
        onboardingsApi.list({ limit: 100 }),
        salesRequestsApi.list({ limit: 100 }),
        partnershipRequestsApi.list({ limit: 100 }),
        apiKeysApi.list({ limit: 100 }),
      ])
    return {
      signups,
      leads,
      clients,
      onboardings,
      salesRequests,
      partnershipRequests,
      apiKeys,
    }
  }, 'overview')

  return (
    <section className="overview-page">
      <div className="page-header">
        <div>
          <h1>Overview</h1>
          <p>Live counts and recent records from the Integra web API.</p>
        </div>
        <button type="button" className="button secondary" onClick={() => void reload()}>
          Refresh
        </button>
      </div>

      {loading ? <StatusBanner tone="info">Loading records…</StatusBanner> : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}

      {data ? (
        <>
          <div className="stat-grid">
            <Link className="stat-card" to="/signups">
              <span>Signups</span>
              <strong>{data.signups.total}</strong>
            </Link>
            <Link className="stat-card" to="/leads">
              <span>Leads</span>
              <strong>{data.leads.total}</strong>
            </Link>
            <Link className="stat-card" to="/clients">
              <span>Clients</span>
              <strong>{data.clients.total}</strong>
            </Link>
            <Link className="stat-card" to="/onboardings">
              <span>Onboarding</span>
              <strong>{data.onboardings.total}</strong>
            </Link>
            <Link className="stat-card" to="/sales-requests">
              <span>Sales requests</span>
              <strong>{data.salesRequests.total}</strong>
            </Link>
            <Link className="stat-card" to="/partnership-requests">
              <span>Partnership requests</span>
              <strong>{data.partnershipRequests.total}</strong>
            </Link>
            <Link className="stat-card" to="/api-keys">
              <span>API Keys</span>
              <strong>{data.apiKeys.total}</strong>
            </Link>
          </div>

          <div className="split-grid">
            <article className="card">
              <h2>Recent signups</h2>
              {data.signups.items.length === 0 ? (
                <p className="muted">No signups yet.</p>
              ) : (
                <ul className="plain-list">
                  {[...data.signups.items].reverse().slice(0, 5).map((signup) => (
                    <li key={signup.id}>
                      <Link to={`/signups/${signup.id}`}>
                        {fullName(signup.firstName, signup.lastName)}
                      </Link>
                      <span>{signup.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="card">
              <h2>Recent leads</h2>
              {data.leads.items.length === 0 ? (
                <p className="muted">No leads yet.</p>
              ) : (
                <ul className="plain-list">
                  {[...data.leads.items].reverse().slice(0, 5).map((lead) => (
                    <li key={lead.id}>
                      <Link to={`/leads/${lead.id}`}>
                        {fullName(lead.firstName, lead.lastName)}
                      </Link>
                      <span>{lead.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="card">
              <h2>Recent clients</h2>
              {data.clients.items.length === 0 ? (
                <p className="muted">No clients yet.</p>
              ) : (
                <ul className="plain-list">
                  {[...data.clients.items].reverse().slice(0, 5).map((client) => (
                    <li key={client.id}>
                      <Link to={`/clients/${client.id}`}>
                        {fullName(client.firstName, client.lastName)}
                      </Link>
                      <span>{client.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="card">
              <h2>Recent onboarding</h2>
              {data.onboardings.items.length === 0 ? (
                <p className="muted">No onboarding records yet.</p>
              ) : (
                <ul className="plain-list">
                  {[...data.onboardings.items].reverse().slice(0, 5).map((onboarding) => (
                    <li key={onboarding.id}>
                      <Link to={`/onboardings/${onboarding.id}`}>
                        {fullName(onboarding.firstName, onboarding.lastName)}
                      </Link>
                      <span>{onboarding.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="card">
              <h2>Recent sales requests</h2>
              {data.salesRequests.items.length === 0 ? (
                <p className="muted">No sales requests yet.</p>
              ) : (
                <ul className="plain-list">
                  {[...data.salesRequests.items].reverse().slice(0, 5).map((request) => (
                    <li key={request.id}>
                      <Link to={`/sales-requests/${request.id}`}>{request.companyName}</Link>
                      <span>{formatDate(request.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="card">
              <h2>Recent partnership requests</h2>
              {data.partnershipRequests.items.length === 0 ? (
                <p className="muted">No partnership requests yet.</p>
              ) : (
                <ul className="plain-list">
                  {[...data.partnershipRequests.items].reverse().slice(0, 5).map((request) => (
                    <li key={request.id}>
                      <Link to={`/partnership-requests/${request.id}`}>
                        {request.companyName}
                      </Link>
                      <span>{request.partnerType}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="card">
              <h2>Recent API keys</h2>
              {data.apiKeys.items.length === 0 ? (
                <p className="muted">No API keys yet.</p>
              ) : (
                <ul className="plain-list">
                  {[...data.apiKeys.items].reverse().slice(0, 5).map((apiKey) => (
                    <li key={apiKey.id}>
                      <Link to={`/api-keys/${apiKey.id}`}>{apiKey.name}</Link>
                      <span>{formatDate(apiKey.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>
        </>
      ) : null}
    </section>
  )
}
