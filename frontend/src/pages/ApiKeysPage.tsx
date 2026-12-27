import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiKeysApi } from '../api/resources'
import { ListSearch } from '../components/ListSearch'
import { StatusBanner } from '../components/StatusBanner'
import { usePagedList } from '../hooks/usePagedList'
import { displayValue, formatDate, maskApiKey } from '../utils/format'

export function ApiKeysPage() {
  const {
    name,
    setName,
    createdAt,
    setCreatedAt,
    items,
    total,
    error,
    loading,
    loadingMore,
    hasMore,
    reload,
    loadMore,
  } = usePagedList(apiKeysApi.list, 'api-keys')
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete(id: number) {
    if (!window.confirm(`Delete API key #${id}?`)) {
      return
    }
    try {
      setActionError(null)
      await apiKeysApi.remove(id)
      await reload()
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete API key')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>API Keys</h1>
          <p>Browse API keys from `/web/api-keys`.</p>
        </div>
        <Link className="button" to="/api-keys/new">
          New API key
        </Link>
      </div>

      <ListSearch
        name={name}
        createdAt={createdAt}
        onNameChange={setName}
        onCreatedAtChange={setCreatedAt}
      />

      <article className="card">
        <h2>Existing API keys</h2>
        {loading ? <StatusBanner tone="info">Loading API keys…</StatusBanner> : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && items.length === 0 ? <p className="muted">No API keys found.</p> : null}
        {items.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>API key</th>
                  <th>Expire date</th>
                  <th>Created by</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((apiKey) => (
                  <tr key={apiKey.id}>
                    <td>{apiKey.id}</td>
                    <td>
                      <Link to={`/api-keys/${apiKey.id}`}>{apiKey.name}</Link>
                    </td>
                    <td className="mono">{maskApiKey(apiKey.apiKey)}</td>
                    <td>{formatDate(apiKey.expireDate)}</td>
                    <td>{displayValue(apiKey.createdBy)}</td>
                    <td>{formatDate(apiKey.createdAt)}</td>
                    <td className="row-actions">
                      <Link className="button secondary small" to={`/api-keys/${apiKey.id}`}>
                        View
                      </Link>
                      <Link
                        className="button secondary small"
                        to={`/api-keys/${apiKey.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="button danger small"
                        onClick={() => void handleDelete(apiKey.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {items.length > 0 ? (
          <div className="list-footer">
            <p className="muted">
              Showing {items.length} of {total}
            </p>
            {hasMore ? (
              <button
                type="button"
                className="button secondary"
                disabled={loadingMore}
                onClick={() => void loadMore()}
              >
                {loadingMore ? 'Loading…' : 'Load more'}
              </button>
            ) : null}
          </div>
        ) : null}
      </article>
    </>
  )
}
