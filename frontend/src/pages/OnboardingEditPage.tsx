import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { onboardingsApi } from '../api/resources'
import type { Onboarding, OnboardingPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'

function toForm(onboarding: Onboarding): OnboardingPayload {
  return {
    email: onboarding.email,
    password: '',
    confirmPassword: '',
    firstName: onboarding.firstName,
    lastName: onboarding.lastName,
    company: onboarding.company,
    registrationNumber: onboarding.registrationNumber ?? '',
    industry: onboarding.industry ?? '',
    country: onboarding.country ?? '',
  }
}

export function OnboardingEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const onboardingId = Number(id)
  const { data, error, loading } = useAsync(
    () => onboardingsApi.get(onboardingId),
    `onboarding-edit-${onboardingId}`,
  )
  const [draft, setDraft] = useState<OnboardingPayload | null>(null)
  const [draftId, setDraftId] = useState(onboardingId)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  if (draftId !== onboardingId) {
    setDraftId(onboardingId)
    setDraft(null)
    setFormError(null)
  }
  const form = draft ?? (data ? toForm(data) : null)

  function updateField<K extends keyof OnboardingPayload>(key: K, value: OnboardingPayload[K]) {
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

    const payload: OnboardingPayload = { ...form }
    if (!payload.password) {
      delete payload.password
      delete payload.confirmPassword
    } else if (payload.password !== payload.confirmPassword) {
      setFormError('password and confirmPassword must match')
      return
    }

    setSaving(true)
    try {
      await onboardingsApi.update(onboardingId, payload)
      navigate('/onboardings')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not update onboarding')
    } finally {
      setSaving(false)
    }
  }

  if (!Number.isFinite(onboardingId)) {
    return <StatusBanner tone="error">Invalid onboarding id.</StatusBanner>
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/onboardings">Onboarding</Link>
          </p>
          <h1>Edit onboarding</h1>
          <p>Update this onboarding through `/web/onboardings`.</p>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading onboarding…</StatusBanner> : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}

      {form ? (
        <article className="card">
          <h2>Update onboarding</h2>
          <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
            <FormField label="Email" htmlFor="edit-onboarding-email" required>
              <input
                id="edit-onboarding-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Company" htmlFor="edit-onboarding-company" required>
              <input
                id="edit-onboarding-company"
                value={form.company}
                onChange={(event) => updateField('company', event.target.value)}
                required
              />
            </FormField>
            <FormField label="First name" htmlFor="edit-onboarding-first-name" required>
              <input
                id="edit-onboarding-first-name"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Last name" htmlFor="edit-onboarding-last-name" required>
              <input
                id="edit-onboarding-last-name"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                required
              />
            </FormField>
            <FormField
              label="New password"
              htmlFor="edit-onboarding-password"
              hint="Leave blank to keep the current password."
            >
              <input
                id="edit-onboarding-password"
                type="password"
                value={form.password ?? ''}
                onChange={(event) => updateField('password', event.target.value)}
              />
            </FormField>
            <FormField label="Confirm new password" htmlFor="edit-onboarding-confirm-password">
              <input
                id="edit-onboarding-confirm-password"
                type="password"
                value={form.confirmPassword ?? ''}
                onChange={(event) => updateField('confirmPassword', event.target.value)}
              />
            </FormField>
            <FormField label="Registration number" htmlFor="edit-onboarding-registration">
              <input
                id="edit-onboarding-registration"
                value={form.registrationNumber}
                onChange={(event) => updateField('registrationNumber', event.target.value)}
              />
            </FormField>
            <FormField label="Industry" htmlFor="edit-onboarding-industry">
              <input
                id="edit-onboarding-industry"
                value={form.industry}
                onChange={(event) => updateField('industry', event.target.value)}
              />
            </FormField>
            <FormField label="Country" htmlFor="edit-onboarding-country">
              <input
                id="edit-onboarding-country"
                value={form.country}
                onChange={(event) => updateField('country', event.target.value)}
              />
            </FormField>
            <div className="form-actions">
              <button type="submit" className="button" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <Link className="button secondary" to="/onboardings">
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
