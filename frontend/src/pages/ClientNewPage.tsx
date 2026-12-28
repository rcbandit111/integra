import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clientsApi } from '../api/resources'
import type { ClientPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'

const emptyForm: ClientPayload = {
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

export function ClientNewPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<ClientPayload>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function updateField<K extends keyof ClientPayload>(key: K, value: ClientPayload[K]) {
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
      await clientsApi.create(form)
      navigate('/clients')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not create client')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/clients">Clients</Link>
          </p>
          <h1>New client</h1>
          <p>Create a client through `/web/clients`.</p>
        </div>
      </div>

      <article className="card">
        <h2>Create client</h2>
        <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
          <FormField label="Email" htmlFor="client-email" required>
            <input
              id="client-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Company" htmlFor="client-company" required>
            <input
              id="client-company"
              value={form.company}
              onChange={(event) => updateField('company', event.target.value)}
              required
            />
          </FormField>
          <FormField label="First name" htmlFor="client-first-name" required>
            <input
              id="client-first-name"
              value={form.firstName}
              onChange={(event) => updateField('firstName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Last name" htmlFor="client-last-name" required>
            <input
              id="client-last-name"
              value={form.lastName}
              onChange={(event) => updateField('lastName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Password" htmlFor="client-password" required>
            <input
              id="client-password"
              type="password"
              value={form.password ?? ''}
              onChange={(event) => updateField('password', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Confirm password" htmlFor="client-confirm-password" required>
            <input
              id="client-confirm-password"
              type="password"
              value={form.confirmPassword ?? ''}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Registration number" htmlFor="client-registration">
            <input
              id="client-registration"
              value={form.registrationNumber}
              onChange={(event) => updateField('registrationNumber', event.target.value)}
            />
          </FormField>
          <FormField label="Industry" htmlFor="client-industry">
            <input
              id="client-industry"
              value={form.industry}
              onChange={(event) => updateField('industry', event.target.value)}
            />
          </FormField>
          <FormField label="Country" htmlFor="client-country">
            <input
              id="client-country"
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
            />
          </FormField>
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Create client'}
            </button>
            <Link className="button secondary" to="/clients">
              Cancel
            </Link>
          </div>
        </form>
        {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
      </article>
    </section>
  )
}
