import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { onboardingsApi } from '../api/resources'
import { ProfileNotes } from '../components/ProfileNotes'
import { ProfileTasks } from '../components/ProfileTasks'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'
import { displayValue, formatDate, fullName } from '../utils/format'

export function OnboardingDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const onboardingId = Number(id)
  const { data, error, loading, reload } = useAsync(
    () => onboardingsApi.get(onboardingId),
    `onboarding-${onboardingId}`,
  )
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleDelete() {
    if (!window.confirm(`Delete onboarding #${onboardingId}?`)) {
      return
    }
    try {
      setActionError(null)
      await onboardingsApi.remove(onboardingId)
      navigate('/onboardings')
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'Could not delete onboarding')
    }
  }

  if (!Number.isFinite(onboardingId)) {
    return <StatusBanner tone="error">Invalid onboarding id.</StatusBanner>
  }

  return (
    <section className="profile-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/onboardings">Onboarding</Link>
          </p>
          <h1>{data ? fullName(data.firstName, data.lastName) : `Onboarding #${onboardingId}`}</h1>
        </div>
        <div className="row-actions">
          <button type="button" className="button secondary" onClick={() => void reload()}>
            Refresh
          </button>
          <Link className="button secondary" to={`/onboardings/${onboardingId}/edit`}>
            Edit
          </Link>
          <button type="button" className="button danger" onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading onboarding…</StatusBanner> : null}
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
              <dt>Email</dt>
              <dd>{data.email}</dd>
            </div>
            <div>
              <dt>Company</dt>
              <dd>{data.company}</dd>
            </div>
            <div>
              <dt>Registration number</dt>
              <dd>{displayValue(data.registrationNumber)}</dd>
            </div>
            <div>
              <dt>Industry</dt>
              <dd>{displayValue(data.industry)}</dd>
            </div>
            <div>
              <dt>Country</dt>
              <dd>{displayValue(data.country)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(data.createdAt)}</dd>
            </div>
          </dl>
        </article>
      ) : null}

      {data ? <ProfileNotes resourceType="onboarding" resourceId={onboardingId} /> : null}
      {data ? <ProfileTasks resourceType="onboarding" resourceId={onboardingId} /> : null}
    </section>
  )
}
