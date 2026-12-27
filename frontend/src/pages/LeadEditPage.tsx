import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { leadsApi } from '../api/resources'
import type { Lead, LeadPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'

function toForm(lead: Lead): LeadPayload {
  return {
    email: lead.email,
    password: '',
    confirmPassword: '',
    firstName: lead.firstName,
    lastName: lead.lastName,
    company: lead.company,
    registrationNumber: lead.registrationNumber ?? '',
    industry: lead.industry ?? '',
    country: lead.country ?? '',
  }
}

export function LeadEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const leadId = Number(id)
  const { data, error, loading } = useAsync(
    () => leadsApi.get(leadId),
    `lead-edit-${leadId}`,
  )
  const [draft, setDraft] = useState<LeadPayload | null>(null)
  const [draftId, setDraftId] = useState(leadId)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  if (draftId !== leadId) {
    setDraftId(leadId)
    setDraft(null)
    setFormError(null)
  }
  const form = draft ?? (data ? toForm(data) : null)

  function updateField<K extends keyof LeadPayload>(key: K, value: LeadPayload[K]) {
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

    const payload: LeadPayload = { ...form }
    if (!payload.password) {
      delete payload.password
      delete payload.confirmPassword
    } else if (payload.password !== payload.confirmPassword) {
      setFormError('password and confirmPassword must match')
      return
    }

    setSaving(true)
    try {
      await leadsApi.update(leadId, payload)
      navigate('/leads')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not update lead')
    } finally {
      setSaving(false)
    }
  }

  if (!Number.isFinite(leadId)) {
    return <StatusBanner tone="error">Invalid lead id.</StatusBanner>
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/leads">Leads</Link>
          </p>
          <h1>Edit lead</h1>
          <p>Update this lead through `/web/leads`.</p>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading lead…</StatusBanner> : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}

      {form ? (
        <article className="card">
          <h2>Update lead</h2>
          <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
            <FormField label="Email" htmlFor="edit-lead-email" required>
              <input
                id="edit-lead-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Company" htmlFor="edit-lead-company" required>
              <input
                id="edit-lead-company"
                value={form.company}
                onChange={(event) => updateField('company', event.target.value)}
                required
              />
            </FormField>
            <FormField label="First name" htmlFor="edit-lead-first-name" required>
              <input
                id="edit-lead-first-name"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Last name" htmlFor="edit-lead-last-name" required>
              <input
                id="edit-lead-last-name"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                required
              />
            </FormField>
            <FormField
              label="New password"
              htmlFor="edit-lead-password"
              hint="Leave blank to keep the current password."
            >
              <input
                id="edit-lead-password"
                type="password"
                value={form.password ?? ''}
                onChange={(event) => updateField('password', event.target.value)}
              />
            </FormField>
            <FormField label="Confirm new password" htmlFor="edit-lead-confirm-password">
              <input
                id="edit-lead-confirm-password"
                type="password"
                value={form.confirmPassword ?? ''}
                onChange={(event) => updateField('confirmPassword', event.target.value)}
              />
            </FormField>
            <FormField label="Registration number" htmlFor="edit-lead-registration">
              <input
                id="edit-lead-registration"
                value={form.registrationNumber}
                onChange={(event) => updateField('registrationNumber', event.target.value)}
              />
            </FormField>
            <FormField label="Industry" htmlFor="edit-lead-industry">
              <input
                id="edit-lead-industry"
                value={form.industry}
                onChange={(event) => updateField('industry', event.target.value)}
              />
            </FormField>
            <FormField label="Country" htmlFor="edit-lead-country">
              <input
                id="edit-lead-country"
                value={form.country}
                onChange={(event) => updateField('country', event.target.value)}
              />
            </FormField>
            <div className="form-actions">
              <button type="submit" className="button" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <Link className="button secondary" to="/leads">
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
