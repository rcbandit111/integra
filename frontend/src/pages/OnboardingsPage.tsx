import { useState } from 'react'
import { Link } from 'react-router-dom'
import { onboardingsApi } from '../api/resources'
import { ListSearch } from '../components/ListSearch'
import { StatusBanner } from '../components/StatusBanner'
import { usePagedList } from '../hooks/usePagedList'
import { displayValue, formatDate, fullName } from '../utils/format'

export function OnboardingsPage() {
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
  } = usePagedList(onboardingsApi.list, 'onboardings')
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete(id: number) {
    if (!window.confirm(`Delete onboarding #${id}?`)) {
      return
    }
    try {
      setActionError(null)
      await onboardingsApi.remove(id)
      await reload()
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete onboarding')
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Onboarding</h1>
          <p>Browse onboarding records from `/web/onboardings`.</p>
        </div>
        <Link className="button" to="/onboardings/new">
          New onboarding
        </Link>
      </div>

      <ListSearch
        name={name}
        createdAt={createdAt}
        onNameChange={setName}
        onCreatedAtChange={setCreatedAt}
      />

      <article className="card">
        <h2>Existing onboardings</h2>
        {loading ? <StatusBanner tone="info">Loading onboardings…</StatusBanner> : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && items.length === 0 ? <p className="muted">No onboardings found.</p> : null}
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
                {items.map((onboarding) => (
                  <tr key={onboarding.id}>
                    <td>{onboarding.id}</td>
                    <td>
                      <Link to={`/onboardings/${onboarding.id}`}>
                        {fullName(onboarding.firstName, onboarding.lastName)}
                      </Link>
                    </td>
                    <td>{onboarding.email}</td>
                    <td>{onboarding.company}</td>
                    <td>{displayValue(onboarding.country)}</td>
                    <td>{formatDate(onboarding.createdAt)}</td>
                    <td className="row-actions">
                      <Link className="button secondary small" to={`/onboardings/${onboarding.id}`}>
                        View
                      </Link>
                      <Link
                        className="button secondary small"
                        to={`/onboardings/${onboarding.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="button danger small"
                        onClick={() => void handleDelete(onboarding.id)}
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
