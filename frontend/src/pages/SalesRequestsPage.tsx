import { useState } from 'react'
import { Link } from 'react-router-dom'
import { salesRequestsApi } from '../api/resources'
import { ListSearch } from '../components/ListSearch'
import { StatusBanner } from '../components/StatusBanner'
import { usePagedList } from '../hooks/usePagedList'
import { displayValue, formatDate, fullName } from '../utils/format'

export function SalesRequestsPage() {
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
  } = usePagedList(salesRequestsApi.list, 'sales-requests')
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete(id: number) {
    if (!window.confirm(`Delete sales request #${id}?`)) {
      return
    }
    try {
      setActionError(null)
      await salesRequestsApi.remove(id)
      await reload()
    } catch (caught) {
      setActionError(
        caught instanceof Error ? caught.message : 'Could not delete sales request',
      )
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Sales requests</h1>
          <p>Browse inbound sales leads from `/web/sales-requests`.</p>
        </div>
        <Link className="button" to="/sales-requests/new">
          New sales request
        </Link>
      </div>

      <ListSearch
        name={name}
        createdAt={createdAt}
        onNameChange={setName}
        onCreatedAtChange={setCreatedAt}
      />

      <article className="card">
        <h2>Existing sales requests</h2>
        {loading ? <StatusBanner tone="info">Loading sales requests…</StatusBanner> : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && items.length === 0 ? (
          <p className="muted">No sales requests found.</p>
        ) : null}
        {items.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Company</th>
                  <th>Contact</th>
                  <th>Email</th>
                  <th>Country</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((request) => (
                  <tr key={request.id}>
                    <td>{request.id}</td>
                    <td>
                      <Link to={`/sales-requests/${request.id}`}>{request.companyName}</Link>
                    </td>
                    <td>{fullName(request.firstName, request.lastName)}</td>
                    <td>{request.email}</td>
                    <td>{displayValue(request.country)}</td>
                    <td>{formatDate(request.createdAt)}</td>
                    <td className="row-actions">
                      <Link
                        className="button secondary small"
                        to={`/sales-requests/${request.id}`}
                      >
                        View
                      </Link>
                      <Link
                        className="button secondary small"
                        to={`/sales-requests/${request.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="button danger small"
                        onClick={() => void handleDelete(request.id)}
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
