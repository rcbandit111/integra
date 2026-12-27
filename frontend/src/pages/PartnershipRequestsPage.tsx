import { useState } from 'react'
import { Link } from 'react-router-dom'
import { partnershipRequestsApi } from '../api/resources'
import { ListSearch } from '../components/ListSearch'
import { StatusBanner } from '../components/StatusBanner'
import { usePagedList } from '../hooks/usePagedList'
import { formatDate, fullName } from '../utils/format'

export function PartnershipRequestsPage() {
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
  } = usePagedList(partnershipRequestsApi.list, 'partnership-requests')
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete(id: number) {
    if (!window.confirm(`Delete partnership request #${id}?`)) {
      return
    }
    try {
      setActionError(null)
      await partnershipRequestsApi.remove(id)
      await reload()
    } catch (caught) {
      setActionError(
        caught instanceof Error ? caught.message : 'Could not delete partnership request',
      )
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Partnership requests</h1>
          <p>Browse partner inquiries from `/web/partnership-requests`.</p>
        </div>
        <Link className="button" to="/partnership-requests/new">
          New partnership request
        </Link>
      </div>

      <ListSearch
        name={name}
        createdAt={createdAt}
        onNameChange={setName}
        onCreatedAtChange={setCreatedAt}
      />

      <article className="card">
        <h2>Existing partnership requests</h2>
        {loading ? (
          <StatusBanner tone="info">Loading partnership requests…</StatusBanner>
        ) : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && items.length === 0 ? (
          <p className="muted">No partnership requests found.</p>
        ) : null}
        {items.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Contact</th>
                  <th>Email</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((request) => (
                  <tr key={request.id}>
                    <td>{request.id}</td>
                    <td>
                      <Link to={`/partnership-requests/${request.id}`}>
                        {request.companyName}
                      </Link>
                    </td>
                    <td>{request.partnerType}</td>
                    <td>{fullName(request.firstName, request.lastName)}</td>
                    <td>{request.email}</td>
                    <td>{formatDate(request.createdAt)}</td>
                    <td className="row-actions">
                      <Link
                        className="button secondary small"
                        to={`/partnership-requests/${request.id}`}
                      >
                        View
                      </Link>
                      <Link
                        className="button secondary small"
                        to={`/partnership-requests/${request.id}/edit`}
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
