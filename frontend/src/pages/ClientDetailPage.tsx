import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { clientsApi } from '../api/resources'
import { ProfileNotes } from '../components/ProfileNotes'
import { ProfileTasks } from '../components/ProfileTasks'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'
import { displayValue, formatDate, fullName } from '../utils/format'

export function ClientDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const clientId = Number(id)
  const { data, error, loading, reload } = useAsync(
    () => clientsApi.get(clientId),
    `client-${clientId}`,
  )
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete() {
    if (!window.confirm(`Delete client #${clientId}?`)) {
      return
    }
    try {
      setActionError(null)
      await clientsApi.remove(clientId)
      navigate('/clients')
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete client')
    }
  }

  if (!Number.isFinite(clientId)) {
    return <StatusBanner tone="error">Invalid client id.</StatusBanner>
  }

  return (
    <section className="profile-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/clients">Clients</Link>
          </p>
          <h1>{data ? fullName(data.firstName, data.lastName) : `Client #${clientId}`}</h1>
        </div>
        <div className="row-actions">
          <button type="button" className="button secondary" onClick={() => void reload()}>
            Refresh
          </button>
          <Link className="button secondary" to={`/clients/${clientId}/edit`}>
            Edit
          </Link>
          <button type="button" className="button danger" onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading client…</StatusBanner> : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
      {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}

      {data ? (
        <article className="card">
          <h2>Record</h2>
          <dl className="detail-grid">
            <div>
              <dt>ID</dt>
              <dd>{data.id}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{data.email}</dd>
            </div>
            <div>
              <dt>Company</dt>
              <dd>{data.company}</dd>
            </div>
            <div>
              <dt>Registration number</dt>
              <dd>{displayValue(data.registrationNumber)}</dd>
            </div>
            <div>
              <dt>Industry</dt>
              <dd>{displayValue(data.industry)}</dd>
            </div>
            <div>
              <dt>Country</dt>
              <dd>{displayValue(data.country)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(data.createdAt)}</dd>
            </div>
          </dl>
        </article>
      ) : null}

      {data ? <ProfileNotes resourceType="client" resourceId={clientId} /> : null}
      {data ? <ProfileTasks resourceType="client" resourceId={clientId} /> : null}
    </section>
  )
}
