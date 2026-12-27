import { useState } from 'react'
import { Link } from 'react-router-dom'
import { leadsApi } from '../api/resources'
import { ListSearch } from '../components/ListSearch'
import { StatusBanner } from '../components/StatusBanner'
import { usePagedList } from '../hooks/usePagedList'
import { displayValue, formatDate, fullName } from '../utils/format'

export function LeadsPage() {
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
  } = usePagedList(leadsApi.list, 'leads')
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete(id: number) {
    if (!window.confirm(`Delete lead #${id}?`)) {
      return
    }
    try {
      setActionError(null)
      await leadsApi.remove(id)
      await reload()
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete lead')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Leads</h1>
          <p>Browse leads from `/web/leads`.</p>
        </div>
        <Link className="button" to="/leads/new">
          New lead
        </Link>
      </div>

      <ListSearch
        name={name}
        createdAt={createdAt}
        onNameChange={setName}
        onCreatedAtChange={setCreatedAt}
      />

      <article className="card">
        <h2>Existing leads</h2>
        {loading ? <StatusBanner tone="info">Loading leads…</StatusBanner> : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && items.length === 0 ? <p className="muted">No leads found.</p> : null}
        {items.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Country</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((lead) => (
                  <tr key={lead.id}>
                    <td>{lead.id}</td>
                    <td>
                      <Link to={`/leads/${lead.id}`}>
                        {fullName(lead.firstName, lead.lastName)}
                      </Link>
                    </td>
                    <td>{lead.email}</td>
                    <td>{lead.company}</td>
                    <td>{displayValue(lead.country)}</td>
                    <td>{formatDate(lead.createdAt)}</td>
                    <td className="row-actions">
                      <Link className="button secondary small" to={`/leads/${lead.id}`}>
                        View
                      </Link>
                      <Link
                        className="button secondary small"
                        to={`/leads/${lead.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="button danger small"
                        onClick={() => void handleDelete(lead.id)}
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
