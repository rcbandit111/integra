import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signupsApi } from '../api/resources'
import type { SignupPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'

const emptyForm: SignupPayload = {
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

export function SignupNewPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<SignupPayload>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function updateField<K extends keyof SignupPayload>(key: K, value: SignupPayload[K]) {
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
      await signupsApi.create(form)
      navigate('/signups')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not create signup')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/signups">Signups</Link>
          </p>
          <h1>New signup</h1>
          <p>Create an account through `/web/signups`.</p>
        </div>
      </div>

      <article className="card">
        <h2>Create signup</h2>
        <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
          <FormField label="Email" htmlFor="signup-email" required>
            <input
              id="signup-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Company" htmlFor="signup-company" required>
            <input
              id="signup-company"
              value={form.company}
              onChange={(event) => updateField('company', event.target.value)}
              required
            />
          </FormField>
          <FormField label="First name" htmlFor="signup-first-name" required>
            <input
              id="signup-first-name"
              value={form.firstName}
              onChange={(event) => updateField('firstName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Last name" htmlFor="signup-last-name" required>
            <input
              id="signup-last-name"
              value={form.lastName}
              onChange={(event) => updateField('lastName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Password" htmlFor="signup-password" required>
            <input
              id="signup-password"
              type="password"
              value={form.password ?? ''}
              onChange={(event) => updateField('password', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Confirm password" htmlFor="signup-confirm-password" required>
            <input
              id="signup-confirm-password"
              type="password"
              value={form.confirmPassword ?? ''}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Registration number" htmlFor="signup-registration">
            <input
              id="signup-registration"
              value={form.registrationNumber}
              onChange={(event) => updateField('registrationNumber', event.target.value)}
            />
          </FormField>
          <FormField label="Industry" htmlFor="signup-industry">
            <input
              id="signup-industry"
              value={form.industry}
              onChange={(event) => updateField('industry', event.target.value)}
            />
          </FormField>
          <FormField label="Country" htmlFor="signup-country">
            <input
              id="signup-country"
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
            />
          </FormField>
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Create signup'}
            </button>
            <Link className="button secondary" to="/signups">
              Cancel
            </Link>
          </div>
        </form>
        {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
      </article>
    </section>
  )
}
