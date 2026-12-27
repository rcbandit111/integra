import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { partnershipRequestsApi } from '../api/resources'
import type { PartnershipRequestPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'

const emptyForm: PartnershipRequestPayload = {
  partnerType: '',
  websiteUrl: '',
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  companyName: '',
  country: '',
  message: '',
}

export function PartnershipRequestNewPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<PartnershipRequestPayload>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function updateField<K extends keyof PartnershipRequestPayload>(
    key: K,
    value: PartnershipRequestPayload[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setSaving(true)
    try {
      await partnershipRequestsApi.create(form)
      navigate('/partnership-requests')
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : 'Could not create partnership request',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/partnership-requests">Partnership requests</Link>
          </p>
          <h1>New partnership request</h1>
          <p>Create a partner inquiry through `/web/partnership-requests`.</p>
        </div>
      </div>

      <article className="card">
        <h2>Create partnership request</h2>
        <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
          <FormField label="Partner type" htmlFor="partner-type" required>
            <select
              id="partner-type"
              value={form.partnerType}
              onChange={(event) => updateField('partnerType', event.target.value)}
              required
            >
              <option value="">Select a type</option>
              <option value="reseller">Reseller</option>
              <option value="integrator">Integrator</option>
              <option value="technology">Technology</option>
              <option value="referral">Referral</option>
            </select>
          </FormField>
          <FormField label="Company name" htmlFor="partner-company" required>
            <input
              id="partner-company"
              value={form.companyName}
              onChange={(event) => updateField('companyName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="First name" htmlFor="partner-first-name" required>
            <input
              id="partner-first-name"
              value={form.firstName}
              onChange={(event) => updateField('firstName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Last name" htmlFor="partner-last-name" required>
            <input
              id="partner-last-name"
              value={form.lastName}
              onChange={(event) => updateField('lastName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Email" htmlFor="partner-email" required>
            <input
              id="partner-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Phone" htmlFor="partner-phone">
            <input
              id="partner-phone"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
            />
          </FormField>
          <FormField label="Website URL" htmlFor="partner-website">
            <input
              id="partner-website"
              type="url"
              value={form.websiteUrl}
              onChange={(event) => updateField('websiteUrl', event.target.value)}
            />
          </FormField>
          <FormField label="Country" htmlFor="partner-country">
            <input
              id="partner-country"
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
            />
          </FormField>
          <FormField label="Message" htmlFor="partner-message">
            <textarea
              id="partner-message"
              rows={4}
              value={form.message}
              onChange={(event) => updateField('message', event.target.value)}
            />
          </FormField>
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Create partnership request'}
            </button>
            <Link className="button secondary" to="/partnership-requests">
              Cancel
            </Link>
          </div>
        </form>
        {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
      </article>
    </section>
  )
}
