import { useState } from 'react'
import { Link } from 'react-router-dom'
import { signupsApi } from '../api/resources'
import { ListSearch } from '../components/ListSearch'
import { StatusBanner } from '../components/StatusBanner'
import { usePagedList } from '../hooks/usePagedList'
import { displayValue, formatDate, fullName } from '../utils/format'

export function SignupsPage() {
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
  } = usePagedList(signupsApi.list, 'signups')
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete(id: number) {
    if (!window.confirm(`Delete signup #${id}?`)) {
      return
    }
    try {
      setActionError(null)
      await signupsApi.remove(id)
      await reload()
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete signup')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Signups</h1>
          <p>Browse accounts from `/web/signups`.</p>
        </div>
        <Link className="button" to="/signups/new">
          New signup
        </Link>
      </div>

      <ListSearch
        name={name}
        createdAt={createdAt}
        onNameChange={setName}
        onCreatedAtChange={setCreatedAt}
      />

      <article className="card">
        <h2>Existing signups</h2>
        {loading ? <StatusBanner tone="info">Loading signups…</StatusBanner> : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && items.length === 0 ? <p className="muted">No signups found.</p> : null}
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
                {items.map((signup) => (
                  <tr key={signup.id}>
                    <td>{signup.id}</td>
                    <td>
                      <Link to={`/signups/${signup.id}`}>
                        {fullName(signup.firstName, signup.lastName)}
                      </Link>
                    </td>
                    <td>{signup.email}</td>
                    <td>{signup.company}</td>
                    <td>{displayValue(signup.country)}</td>
                    <td>{formatDate(signup.createdAt)}</td>
                    <td className="row-actions">
                      <Link className="button secondary small" to={`/signups/${signup.id}`}>
                        View
                      </Link>
                      <Link
                        className="button secondary small"
                        to={`/signups/${signup.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="button danger small"
                        onClick={() => void handleDelete(signup.id)}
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
