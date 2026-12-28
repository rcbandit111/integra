import { useState } from 'react'
import { Link } from 'react-router-dom'
import { clientsApi } from '../api/resources'
import { ListSearch } from '../components/ListSearch'
import { StatusBanner } from '../components/StatusBanner'
import { usePagedList } from '../hooks/usePagedList'
import { displayValue, formatDate, fullName } from '../utils/format'

export function ClientsPage() {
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
  } = usePagedList(clientsApi.list, 'clients')
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete(id: number) {
    if (!window.confirm(`Delete client #${id}?`)) {
      return
    }
    try {
      setActionError(null)
      await clientsApi.remove(id)
      await reload()
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete client')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p>Browse clients from `/web/clients`.</p>
        </div>
        <Link className="button" to="/clients/new">
          New client
        </Link>
      </div>

      <ListSearch
        name={name}
        createdAt={createdAt}
        onNameChange={setName}
        onCreatedAtChange={setCreatedAt}
      />

      <article className="card">
        <h2>Existing clients</h2>
        {loading ? <StatusBanner tone="info">Loading clients…</StatusBanner> : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && items.length === 0 ? <p className="muted">No clients found.</p> : null}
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
                {items.map((client) => (
                  <tr key={client.id}>
                    <td>{client.id}</td>
                    <td>
                      <Link to={`/clients/${client.id}`}>
                        {fullName(client.firstName, client.lastName)}
                      </Link>
                    </td>
                    <td>{client.email}</td>
                    <td>{client.company}</td>
                    <td>{displayValue(client.country)}</td>
                    <td>{formatDate(client.createdAt)}</td>
                    <td className="row-actions">
                      <Link className="button secondary small" to={`/clients/${client.id}`}>
                        View
                      </Link>
                      <Link
                        className="button secondary small"
                        to={`/clients/${client.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="button danger small"
                        onClick={() => void handleDelete(client.id)}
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
