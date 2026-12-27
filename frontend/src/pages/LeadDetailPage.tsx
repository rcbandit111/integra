import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { leadsApi } from '../api/resources'
import { ProfileNotes } from '../components/ProfileNotes'
import { ProfileTasks } from '../components/ProfileTasks'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'
import { displayValue, formatDate, fullName } from '../utils/format'

export function LeadDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const leadId = Number(id)
  const { data, error, loading, reload } = useAsync(
    () => leadsApi.get(leadId),
    `lead-${leadId}`,
  )
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete() {
    if (!window.confirm(`Delete lead #${leadId}?`)) {
      return
    }
    try {
      setActionError(null)
      await leadsApi.remove(leadId)
      navigate('/leads')
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete lead')
    }
  }

  if (!Number.isFinite(leadId)) {
    return <StatusBanner tone="error">Invalid lead id.</StatusBanner>
  }

  return (
    <section className="profile-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/leads">Leads</Link>
          </p>
          <h1>{data ? fullName(data.firstName, data.lastName) : `Lead #${leadId}`}</h1>
        </div>
        <div className="row-actions">
          <button type="button" className="button secondary" onClick={() => void reload()}>
            Refresh
          </button>
          <Link className="button secondary" to={`/leads/${leadId}/edit`}>
            Edit
          </Link>
          <button type="button" className="button danger" onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading lead…</StatusBanner> : null}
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

      {data ? <ProfileNotes resourceType="lead" resourceId={leadId} /> : null}
      {data ? <ProfileTasks resourceType="lead" resourceId={leadId} /> : null}
    </section>
  )
}
