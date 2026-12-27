import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { partnershipRequestsApi } from '../api/resources'
import { ProfileNotes } from '../components/ProfileNotes'
import { ProfileTasks } from '../components/ProfileTasks'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'
import { displayValue, formatDate } from '../utils/format'

export function PartnershipRequestDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const requestId = Number(id)
  const { data, error, loading, reload } = useAsync(
    () => partnershipRequestsApi.get(requestId),
    `partnership-request-${requestId}`,
  )
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete() {
    if (!window.confirm(`Delete partnership request #${requestId}?`)) {
      return
    }
    try {
      setActionError(null)
      await partnershipRequestsApi.remove(requestId)
      navigate('/partnership-requests')
    } catch (caught) {
      setActionError(
        caught instanceof Error ? caught.message : 'Could not delete partnership request',
      )
    }
  }

  if (!Number.isFinite(requestId)) {
    return <StatusBanner tone="error">Invalid partnership request id.</StatusBanner>
  }

  return (
    <section className="profile-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/partnership-requests">Partnership requests</Link>
          </p>
          <h1>{data ? data.companyName : `Partnership request #${requestId}`}</h1>
        </div>
        <div className="row-actions">
          <button type="button" className="button secondary" onClick={() => void reload()}>
            Refresh
          </button>
          <Link className="button secondary" to={`/partnership-requests/${requestId}/edit`}>
            Edit
          </Link>
          <button type="button" className="button danger" onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
      </div>

      {loading ? (
        <StatusBanner tone="info">Loading partnership request…</StatusBanner>
      ) : null}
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
              <dt>Partner type</dt>
              <dd>{data.partnerType}</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>
                {data.firstName} {data.lastName}
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{data.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{displayValue(data.phone)}</dd>
            </div>
            <div>
              <dt>Website</dt>
              <dd>{displayValue(data.websiteUrl)}</dd>
            </div>
            <div>
              <dt>Country</dt>
              <dd>{displayValue(data.country)}</dd>
            </div>
            <div>
              <dt>Message</dt>
              <dd>{displayValue(data.message)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(data.createdAt)}</dd>
            </div>
          </dl>
        </article>
      ) : null}

      {data ? (
        <ProfileNotes resourceType="partnership-request" resourceId={requestId} />
      ) : null}
      {data ? (
        <ProfileTasks resourceType="partnership-request" resourceId={requestId} />
      ) : null}
    </section>
  )
}
