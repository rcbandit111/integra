import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { salesRequestsApi } from '../api/resources'
import { ProfileNotes } from '../components/ProfileNotes'
import { ProfileTasks } from '../components/ProfileTasks'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'
import { displayValue, formatDate } from '../utils/format'

export function SalesRequestDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const requestId = Number(id)
  const { data, error, loading, reload } = useAsync(
    () => salesRequestsApi.get(requestId),
    `sales-request-${requestId}`,
  )
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete() {
    if (!window.confirm(`Delete sales request #${requestId}?`)) {
      return
    }
    try {
      setActionError(null)
      await salesRequestsApi.remove(requestId)
      navigate('/sales-requests')
    } catch (caught) {
      setActionError(
        caught instanceof Error ? caught.message : 'Could not delete sales request',
      )
    }
  }

  if (!Number.isFinite(requestId)) {
    return <StatusBanner tone="error">Invalid sales request id.</StatusBanner>
  }

  return (
    <section className="profile-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/sales-requests">Sales requests</Link>
          </p>
          <h1>{data ? data.companyName : `Sales request #${requestId}`}</h1>
        </div>
        <div className="row-actions">
          <button type="button" className="button secondary" onClick={() => void reload()}>
            Refresh
          </button>
          <Link className="button secondary" to={`/sales-requests/${requestId}/edit`}>
            Edit
          </Link>
          <button type="button" className="button danger" onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading sales request…</StatusBanner> : null}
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
              <dt>Country</dt>
              <dd>{displayValue(data.country)}</dd>
            </div>
            <div>
              <dt>Projected monthly volume</dt>
              <dd>{displayValue(data.projectedMonthlyVolume)}</dd>
            </div>
            <div>
              <dt>Industry</dt>
              <dd>{displayValue(data.industry)}</dd>
            </div>
            <div>
              <dt>Company website</dt>
              <dd>{displayValue(data.companyWebsite)}</dd>
            </div>
            <div>
              <dt>Ecommerce platform</dt>
              <dd>{displayValue(data.isEcommercePlatform)}</dd>
            </div>
            <div>
              <dt>Business description</dt>
              <dd>{displayValue(data.businessDescription)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(data.createdAt)}</dd>
            </div>
          </dl>
        </article>
      ) : null}

      {data ? (
        <ProfileNotes resourceType="sales-request" resourceId={requestId} />
      ) : null}
      {data ? (
        <ProfileTasks resourceType="sales-request" resourceId={requestId} />
      ) : null}
    </section>
  )
}
