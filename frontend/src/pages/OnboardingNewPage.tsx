import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { onboardingsApi } from '../api/resources'
import type { OnboardingPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'

const emptyForm: OnboardingPayload = {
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

export function OnboardingNewPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<OnboardingPayload>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function updateField<K extends keyof OnboardingPayload>(key: K, value: OnboardingPayload[K]) {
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
      await onboardingsApi.create(form)
      navigate('/onboardings')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not create onboarding')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/onboardings">Onboarding</Link>
          </p>
          <h1>New onboarding</h1>
          <p>Create an onboarding through `/web/onboardings`.</p>
        </div>
      </div>

      <article className="card">
        <h2>Create onboarding</h2>
        <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
          <FormField label="Email" htmlFor="onboarding-email" required>
            <input
              id="onboarding-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Company" htmlFor="onboarding-company" required>
            <input
              id="onboarding-company"
              value={form.company}
              onChange={(event) => updateField('company', event.target.value)}
              required
            />
          </FormField>
          <FormField label="First name" htmlFor="onboarding-first-name" required>
            <input
              id="onboarding-first-name"
              value={form.firstName}
              onChange={(event) => updateField('firstName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Last name" htmlFor="onboarding-last-name" required>
            <input
              id="onboarding-last-name"
              value={form.lastName}
              onChange={(event) => updateField('lastName', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Password" htmlFor="onboarding-password" required>
            <input
              id="onboarding-password"
              type="password"
              value={form.password ?? ''}
              onChange={(event) => updateField('password', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Confirm password" htmlFor="onboarding-confirm-password" required>
            <input
              id="onboarding-confirm-password"
              type="password"
              value={form.confirmPassword ?? ''}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              required
            />
          </FormField>
          <FormField label="Registration number" htmlFor="onboarding-registration">
            <input
              id="onboarding-registration"
              value={form.registrationNumber}
              onChange={(event) => updateField('registrationNumber', event.target.value)}
            />
          </FormField>
          <FormField label="Industry" htmlFor="onboarding-industry">
            <input
              id="onboarding-industry"
              value={form.industry}
              onChange={(event) => updateField('industry', event.target.value)}
            />
          </FormField>
          <FormField label="Country" htmlFor="onboarding-country">
            <input
              id="onboarding-country"
              value={form.country}
              onChange={(event) => updateField('country', event.target.value)}
            />
          </FormField>
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Create onboarding'}
            </button>
            <Link className="button secondary" to="/onboardings">
              Cancel
            </Link>
          </div>
        </form>
        {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
      </article>
    </section>
  )
}
