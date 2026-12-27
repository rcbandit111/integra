import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { salesRequestsApi } from '../api/resources'
import type { SalesRequest, SalesRequestPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'

function toForm(request: SalesRequest): SalesRequestPayload {
  return {
    firstName: request.firstName,
    lastName: request.lastName,
    phone: request.phone ?? '',
    email: request.email,
    companyName: request.companyName,
    country: request.country ?? '',
    projectedMonthlyVolume: request.projectedMonthlyVolume ?? '',
    industry: request.industry ?? '',
    companyWebsite: request.companyWebsite ?? '',
    isEcommercePlatform: request.isEcommercePlatform ?? '',
    businessDescription: request.businessDescription ?? '',
  }
}

export function SalesRequestEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const requestId = Number(id)
  const { data, error, loading } = useAsync(
    () => salesRequestsApi.get(requestId),
    `sales-request-edit-${requestId}`,
  )
  const [draft, setDraft] = useState<SalesRequestPayload | null>(null)
  const [draftId, setDraftId] = useState(requestId)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  if (draftId !== requestId) {
    setDraftId(requestId)
    setDraft(null)
    setFormError(null)
  }
  const form = draft ?? (data ? toForm(data) : null)

  function updateField<K extends keyof SalesRequestPayload>(
    key: K,
    value: SalesRequestPayload[K],
  ) {
    setDraft((current) => {
      const base = current ?? (data ? toForm(data) : null)
      return base ? { ...base, [key]: value } : current
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form) {
      return
    }
    setFormError(null)
    setSaving(true)
    try {
      await salesRequestsApi.update(requestId, form)
      navigate('/sales-requests')
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : 'Could not update sales request',
      )
    } finally {
      setSaving(false)
    }
  }

  if (!Number.isFinite(requestId)) {
    return <StatusBanner tone="error">Invalid sales request id.</StatusBanner>
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/sales-requests">Sales requests</Link>
          </p>
          <h1>Edit sales request</h1>
          <p>Update this inbound sales lead through `/web/sales-requests`.</p>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading sales request…</StatusBanner> : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}

      {form ? (
        <article className="card">
          <h2>Update sales request</h2>
          <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
            <FormField label="First name" htmlFor="edit-sales-first-name" required>
              <input
                id="edit-sales-first-name"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Last name" htmlFor="edit-sales-last-name" required>
              <input
                id="edit-sales-last-name"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Email" htmlFor="edit-sales-email" required>
              <input
                id="edit-sales-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Company name" htmlFor="edit-sales-company" required>
              <input
                id="edit-sales-company"
                value={form.companyName}
                onChange={(event) => updateField('companyName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Phone" htmlFor="edit-sales-phone">
              <input
                id="edit-sales-phone"
                value={form.phone}
                onChange={(event) => updateField('phone', event.target.value)}
              />
            </FormField>
            <FormField label="Country" htmlFor="edit-sales-country">
              <input
                id="edit-sales-country"
                value={form.country}
                onChange={(event) => updateField('country', event.target.value)}
              />
            </FormField>
            <FormField label="Projected monthly volume" htmlFor="edit-sales-volume">
              <input
                id="edit-sales-volume"
                value={form.projectedMonthlyVolume}
                onChange={(event) => updateField('projectedMonthlyVolume', event.target.value)}
              />
            </FormField>
            <FormField label="Industry" htmlFor="edit-sales-industry">
              <input
                id="edit-sales-industry"
                value={form.industry}
                onChange={(event) => updateField('industry', event.target.value)}
              />
            </FormField>
            <FormField label="Company website" htmlFor="edit-sales-website">
              <input
                id="edit-sales-website"
                type="url"
                value={form.companyWebsite}
                onChange={(event) => updateField('companyWebsite', event.target.value)}
              />
            </FormField>
            <FormField label="Ecommerce platform" htmlFor="edit-sales-ecommerce">
              <select
                id="edit-sales-ecommerce"
                value={form.isEcommercePlatform}
                onChange={(event) => updateField('isEcommercePlatform', event.target.value)}
              >
                <option value="">Not specified</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </FormField>
            <FormField label="Business description" htmlFor="edit-sales-description">
              <textarea
                id="edit-sales-description"
                rows={4}
                value={form.businessDescription}
                onChange={(event) => updateField('businessDescription', event.target.value)}
              />
            </FormField>
            <div className="form-actions">
              <button type="submit" className="button" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <Link className="button secondary" to="/sales-requests">
                Cancel
              </Link>
            </div>
          </form>
          {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
        </article>
      ) : null}
    </section>
  )
}
