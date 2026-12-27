import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { signupsApi } from '../api/resources'
import type { Signup, SignupPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'

function toForm(signup: Signup): SignupPayload {
  return {
    email: signup.email,
    password: '',
    confirmPassword: '',
    firstName: signup.firstName,
    lastName: signup.lastName,
    company: signup.company,
    registrationNumber: signup.registrationNumber ?? '',
    industry: signup.industry ?? '',
    country: signup.country ?? '',
  }
}

export function SignupEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const signupId = Number(id)
  const { data, error, loading } = useAsync(
    () => signupsApi.get(signupId),
    `signup-edit-${signupId}`,
  )
  const [draft, setDraft] = useState<SignupPayload | null>(null)
  const [draftId, setDraftId] = useState(signupId)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  if (draftId !== signupId) {
    setDraftId(signupId)
    setDraft(null)
    setFormError(null)
  }
  const form = draft ?? (data ? toForm(data) : null)

  function updateField<K extends keyof SignupPayload>(key: K, value: SignupPayload[K]) {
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

    const payload: SignupPayload = { ...form }
    if (!payload.password) {
      delete payload.password
      delete payload.confirmPassword
    } else if (payload.password !== payload.confirmPassword) {
      setFormError('password and confirmPassword must match')
      return
    }

    setSaving(true)
    try {
      await signupsApi.update(signupId, payload)
      navigate('/signups')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not update signup')
    } finally {
      setSaving(false)
    }
  }

  if (!Number.isFinite(signupId)) {
    return <StatusBanner tone="error">Invalid signup id.</StatusBanner>
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/signups">Signups</Link>
          </p>
          <h1>Edit signup</h1>
          <p>Update this account through `/web/signups`.</p>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading signup…</StatusBanner> : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}

      {form ? (
        <article className="card">
          <h2>Update signup</h2>
          <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
            <FormField label="Email" htmlFor="edit-signup-email" required>
              <input
                id="edit-signup-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Company" htmlFor="edit-signup-company" required>
              <input
                id="edit-signup-company"
                value={form.company}
                onChange={(event) => updateField('company', event.target.value)}
                required
              />
            </FormField>
            <FormField label="First name" htmlFor="edit-signup-first-name" required>
              <input
                id="edit-signup-first-name"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Last name" htmlFor="edit-signup-last-name" required>
              <input
                id="edit-signup-last-name"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                required
              />
            </FormField>
            <FormField
              label="New password"
              htmlFor="edit-signup-password"
              hint="Leave blank to keep the current password."
            >
              <input
                id="edit-signup-password"
                type="password"
                value={form.password ?? ''}
                onChange={(event) => updateField('password', event.target.value)}
              />
            </FormField>
            <FormField label="Confirm new password" htmlFor="edit-signup-confirm-password">
              <input
                id="edit-signup-confirm-password"
                type="password"
                value={form.confirmPassword ?? ''}
                onChange={(event) => updateField('confirmPassword', event.target.value)}
              />
            </FormField>
            <FormField label="Registration number" htmlFor="edit-signup-registration">
              <input
                id="edit-signup-registration"
                value={form.registrationNumber}
                onChange={(event) => updateField('registrationNumber', event.target.value)}
              />
            </FormField>
            <FormField label="Industry" htmlFor="edit-signup-industry">
              <input
                id="edit-signup-industry"
                value={form.industry}
                onChange={(event) => updateField('industry', event.target.value)}
              />
            </FormField>
            <FormField label="Country" htmlFor="edit-signup-country">
              <input
                id="edit-signup-country"
                value={form.country}
                onChange={(event) => updateField('country', event.target.value)}
              />
            </FormField>
            <div className="form-actions">
              <button type="submit" className="button" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <Link className="button secondary" to="/signups">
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
