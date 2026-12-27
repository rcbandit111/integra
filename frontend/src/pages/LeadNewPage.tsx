import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { leadsApi } from '../api/resources'
import type { LeadPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'

const emptyForm: LeadPayload = {
  email: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  company: '',
  registrationNumber: '',
  industry: '',
  country: '',
}

export function LeadNewPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<LeadPayload>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function updateField<K extends keyof LeadPayload>(key: K, value: LeadPayload[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    if (form.password !== form.confirmPassword) {
      setFormError('password and confirmPassword must match')
      return
    }

    setSaving(true)
    try {
      await leadsApi.create(form)
      navigate('/leads')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not create lead')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/leads">Leads</Link>
          </p>
          <h1>New lead</h1>
          <p>Create a lead through `/web/leads`.</p>
        </div>
      </div>

      <article className="card">
        <h2>Create lead</h2>
        <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
          <FormField label="Email" htmlFor="lead-email" required>
            <input
              id="lead-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Company" htmlFor="lead-company" required>
            <input
              id="lead-company"
              value={form.company}
              onChange={(event) => updateField('company', event.target.value)}
              required
            />
          </FormField>
          <FormField label="First name" htmlFor="lead-first-name" required>
            <input
              id="lead-first-name"
              value={form.firstName}
              onChange={(event) => updateField('firstName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Last name" htmlFor="lead-last-name" required>
            <input
              id="lead-last-name"
              value={form.lastName}
              onChange={(event) => updateField('lastName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Password" htmlFor="lead-password" required>
            <input
              id="lead-password"
              type="password"
              value={form.password ?? ''}
              onChange={(event) => updateField('password', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Confirm password" htmlFor="lead-confirm-password" required>
            <input
              id="lead-confirm-password"
              type="password"
              value={form.confirmPassword ?? ''}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Registration number" htmlFor="lead-registration">
            <input
              id="lead-registration"
              value={form.registrationNumber}
              onChange={(event) => updateField('registrationNumber', event.target.value)}
            />
          </FormField>
          <FormField label="Industry" htmlFor="lead-industry">
            <input
              id="lead-industry"
              value={form.industry}
              onChange={(event) => updateField('industry', event.target.value)}
            />
          </FormField>
          <FormField label="Country" htmlFor="lead-country">
            <input
              id="lead-country"
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
            />
          </FormField>
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Create lead'}
            </button>
            <Link className="button secondary" to="/leads">
              Cancel
            </Link>
          </div>
        </form>
        {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
      </article>
    </section>
  )
}
