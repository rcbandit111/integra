import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { partnershipRequestsApi } from '../api/resources'
import type { PartnershipRequest, PartnershipRequestPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'

function toForm(request: PartnershipRequest): PartnershipRequestPayload {
  return {
    partnerType: request.partnerType,
    websiteUrl: request.websiteUrl ?? '',
    firstName: request.firstName,
    lastName: request.lastName,
    phone: request.phone ?? '',
    email: request.email,
    companyName: request.companyName,
    country: request.country ?? '',
    message: request.message ?? '',
  }
}

const partnerTypes = ['reseller', 'integrator', 'technology', 'referral']

export function PartnershipRequestEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const requestId = Number(id)
  const { data, error, loading } = useAsync(
    () => partnershipRequestsApi.get(requestId),
    `partnership-request-edit-${requestId}`,
  )
  const [draft, setDraft] = useState<PartnershipRequestPayload | null>(null)
  const [draftId, setDraftId] = useState(requestId)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  if (draftId !== requestId) {
    setDraftId(requestId)
    setDraft(null)
    setFormError(null)
  }
  const form = draft ?? (data ? toForm(data) : null)

  function updateField<K extends keyof PartnershipRequestPayload>(
    key: K,
    value: PartnershipRequestPayload[K],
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
      await partnershipRequestsApi.update(requestId, form)
      navigate('/partnership-requests')
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : 'Could not update partnership request',
      )
    } finally {
      setSaving(false)
    }
  }

  if (!Number.isFinite(requestId)) {
    return <StatusBanner tone="error">Invalid partnership request id.</StatusBanner>
  }

  const typeOptions =
    form && !partnerTypes.includes(form.partnerType)
      ? [form.partnerType, ...partnerTypes]
      : partnerTypes

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/partnership-requests">Partnership requests</Link>
          </p>
          <h1>Edit partnership request</h1>
          <p>Update this partner inquiry through `/web/partnership-requests`.</p>
        </div>
      </div>

      {loading ? (
        <StatusBanner tone="info">Loading partnership request…</StatusBanner>
      ) : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}

      {form ? (
        <article className="card">
          <h2>Update partnership request</h2>
          <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
            <FormField label="Partner type" htmlFor="edit-partner-type" required>
              <select
                id="edit-partner-type"
                value={form.partnerType}
                onChange={(event) => updateField('partnerType', event.target.value)}
                required
              >
                {typeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Company name" htmlFor="edit-partner-company" required>
              <input
                id="edit-partner-company"
                value={form.companyName}
                onChange={(event) => updateField('companyName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="First name" htmlFor="edit-partner-first-name" required>
              <input
                id="edit-partner-first-name"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Last name" htmlFor="edit-partner-last-name" required>
              <input
                id="edit-partner-last-name"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Email" htmlFor="edit-partner-email" required>
              <input
                id="edit-partner-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Phone" htmlFor="edit-partner-phone">
              <input
                id="edit-partner-phone"
                value={form.phone}
                onChange={(event) => updateField('phone', event.target.value)}
              />
            </FormField>
            <FormField label="Website URL" htmlFor="edit-partner-website">
              <input
                id="edit-partner-website"
                type="url"
                value={form.websiteUrl}
                onChange={(event) => updateField('websiteUrl', event.target.value)}
              />
            </FormField>
            <FormField label="Country" htmlFor="edit-partner-country">
              <input
                id="edit-partner-country"
                value={form.country}
                onChange={(event) => updateField('country', event.target.value)}
              />
            </FormField>
            <FormField label="Message" htmlFor="edit-partner-message">
              <textarea
                id="edit-partner-message"
                rows={4}
                value={form.message}
                onChange={(event) => updateField('message', event.target.value)}
              />
            </FormField>
            <div className="form-actions">
              <button type="submit" className="button" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <Link className="button secondary" to="/partnership-requests">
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
