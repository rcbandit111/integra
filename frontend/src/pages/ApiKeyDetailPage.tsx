import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiKeysApi } from '../api/resources'
import { ProfileNotes } from '../components/ProfileNotes'
import { ProfileTasks } from '../components/ProfileTasks'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'
import { displayValue, formatDate } from '../utils/format'

export function ApiKeyDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const apiKeyId = Number(id)
  const { data, error, loading, reload } = useAsync(
    () => apiKeysApi.get(apiKeyId),
    `api-key-${apiKeyId}`,
  )
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete() {
    if (!window.confirm(`Delete API key #${apiKeyId}?`)) {
      return
    }
    try {
      setActionError(null)
      await apiKeysApi.remove(apiKeyId)
      navigate('/api-keys')
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete API key')
    }
  }

  if (!Number.isFinite(apiKeyId)) {
    return <StatusBanner tone="error">Invalid API key id.</StatusBanner>
  }

  return (
    <section className="profile-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/api-keys">API Keys</Link>
          </p>
          <h1>{data ? data.name : `API key #${apiKeyId}`}</h1>
        </div>
        <div className="row-actions">
          <button type="button" className="button secondary" onClick={() => void reload()}>
            Refresh
          </button>
          <Link className="button secondary" to={`/api-keys/${apiKeyId}/edit`}>
            Edit
          </Link>
          <button type="button" className="button danger" onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading API key…</StatusBanner> : null}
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
              <dt>Name</dt>
              <dd>{data.name}</dd>
            </div>
            <div>
              <dt>API key</dt>
              <dd className="mono">{data.apiKey}</dd>
            </div>
            <div>
              <dt>Expire date</dt>
              <dd>{formatDate(data.expireDate)}</dd>
            </div>
            <div>
              <dt>Created by</dt>
              <dd>{displayValue(data.createdBy)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(data.createdAt)}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{formatDate(data.updatedAt)}</dd>
            </div>
          </dl>
        </article>
      ) : null}

      {data ? <ProfileNotes resourceType="api-key" resourceId={apiKeyId} /> : null}
      {data ? <ProfileTasks resourceType="api-key" resourceId={apiKeyId} /> : null}
    </section>
  )
}
