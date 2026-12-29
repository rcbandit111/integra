import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { salesRequestsApi } from '../api/resources'
import type { SalesRequestPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'

const emptyForm: SalesRequestPayload = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  companyName: '',
  country: '',
  projectedMonthlyVolume: '',
  industry: '',
  companyWebsite: '',
  isEcommercePlatform: '',
  businessDescription: '',
}

export function SalesRequestNewPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<SalesRequestPayload>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function updateField<K extends keyof SalesRequestPayload>(
    key: K,
    value: SalesRequestPayload[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setSaving(true)
    try {
      await salesRequestsApi.create(form)
      navigate('/sales-requests')
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : 'Could not create sales request',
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
            <Link to="/sales-requests">Sales requests</Link>
          </p>
          <h1>New Sales Request</h1>
          <p>Create an inbound sales lead through `/web/sales-requests`.</p>
        </div>
      </div>

      <article className="card">
        <h2>Create sales request</h2>
        <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
          <FormField label="First name" htmlFor="sales-first-name" required>
            <input
              id="sales-first-name"
              value={form.firstName}
              onChange={(event) => updateField('firstName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Last name" htmlFor="sales-last-name" required>
            <input
              id="sales-last-name"
              value={form.lastName}
              onChange={(event) => updateField('lastName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Email" htmlFor="sales-email" required>
            <input
              id="sales-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Company name" htmlFor="sales-company" required>
            <input
              id="sales-company"
              value={form.companyName}
              onChange={(event) => updateField('companyName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Phone" htmlFor="sales-phone">
            <input
              id="sales-phone"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
            />
          </FormField>
          <FormField label="Country" htmlFor="sales-country">
            <input
              id="sales-country"
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
            />
          </FormField>
          <FormField label="Projected monthly volume" htmlFor="sales-volume">
            <input
              id="sales-volume"
              value={form.projectedMonthlyVolume}
              onChange={(event) => updateField('projectedMonthlyVolume', event.target.value)}
            />
          </FormField>
          <FormField label="Industry" htmlFor="sales-industry">
            <input
              id="sales-industry"
              value={form.industry}
              onChange={(event) => updateField('industry', event.target.value)}
            />
          </FormField>
          <FormField label="Company website" htmlFor="sales-website">
            <input
              id="sales-website"
              type="url"
              value={form.companyWebsite}
              onChange={(event) => updateField('companyWebsite', event.target.value)}
            />
          </FormField>
          <FormField label="Ecommerce platform" htmlFor="sales-ecommerce">
            <select
              id="sales-ecommerce"
              value={form.isEcommercePlatform}
              onChange={(event) => updateField('isEcommercePlatform', event.target.value)}
            >
              <option value="">Not specified</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </FormField>
          <FormField label="Business description" htmlFor="sales-description">
            <textarea
              id="sales-description"
              rows={4}
              value={form.businessDescription}
              onChange={(event) => updateField('businessDescription', event.target.value)}
            />
          </FormField>
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Create sales request'}
            </button>
            <Link className="button secondary" to="/sales-requests">
              Cancel
            </Link>
          </div>
        </form>
        {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
      </article>
    </section>
  )
}
