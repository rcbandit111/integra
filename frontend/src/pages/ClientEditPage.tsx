import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { clientsApi } from '../api/resources'
import type { Client, ClientPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'

function toForm(client: Client): ClientPayload {
  return {
    email: client.email,
    password: '',
    confirmPassword: '',
    firstName: client.firstName,
    lastName: client.lastName,
    company: client.company,
    registrationNumber: client.registrationNumber ?? '',
    industry: client.industry ?? '',
    country: client.country ?? '',
  }
}

export function ClientEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const clientId = Number(id)
  const { data, error, loading } = useAsync(
    () => clientsApi.get(clientId),
    `client-edit-${clientId}`,
  )
  const [draft, setDraft] = useState<ClientPayload | null>(null)
  const [draftId, setDraftId] = useState(clientId)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  if (draftId !== clientId) {
    setDraftId(clientId)
    setDraft(null)
    setFormError(null)
  }
  const form = draft ?? (data ? toForm(data) : null)

  function updateField<K extends keyof ClientPayload>(key: K, value: ClientPayload[K]) {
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

    const payload: ClientPayload = { ...form }
    if (!payload.password) {
      delete payload.password
      delete payload.confirmPassword
    } else if (payload.password !== payload.confirmPassword) {
      setFormError('password and confirmPassword must match')
      return
    }

    setSaving(true)
    try {
      await clientsApi.update(clientId, payload)
      navigate('/clients')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not update client')
    } finally {
      setSaving(false)
    }
  }

  if (!Number.isFinite(clientId)) {
    return <StatusBanner tone="error">Invalid client id.</StatusBanner>
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/clients">Clients</Link>
          </p>
          <h1>Edit client</h1>
          <p>Update this client through `/web/clients`.</p>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading client…</StatusBanner> : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}

      {form ? (
        <article className="card">
          <h2>Update client</h2>
          <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
            <FormField label="Email" htmlFor="edit-client-email" required>
              <input
                id="edit-client-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField('email', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Company" htmlFor="edit-client-company" required>
              <input
                id="edit-client-company"
                value={form.company}
                onChange={(event) => updateField('company', event.target.value)}
                required
              />
            </FormField>
            <FormField label="First name" htmlFor="edit-client-first-name" required>
              <input
                id="edit-client-first-name"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                required
              />
            </FormField>
            <FormField label="Last name" htmlFor="edit-client-last-name" required>
              <input
                id="edit-client-last-name"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                required
              />
            </FormField>
            <FormField
              label="New password"
              htmlFor="edit-client-password"
              hint="Leave blank to keep the current password."
            >
              <input
                id="edit-client-password"
                type="password"
                value={form.password ?? ''}
                onChange={(event) => updateField('password', event.target.value)}
              />
            </FormField>
            <FormField label="Confirm new password" htmlFor="edit-client-confirm-password">
              <input
                id="edit-client-confirm-password"
                type="password"
                value={form.confirmPassword ?? ''}
                onChange={(event) => updateField('confirmPassword', event.target.value)}
              />
            </FormField>
            <FormField label="Registration number" htmlFor="edit-client-registration">
              <input
                id="edit-client-registration"
                value={form.registrationNumber}
                onChange={(event) => updateField('registrationNumber', event.target.value)}
              />
            </FormField>
            <FormField label="Industry" htmlFor="edit-client-industry">
              <input
                id="edit-client-industry"
                value={form.industry}
                onChange={(event) => updateField('industry', event.target.value)}
              />
            </FormField>
            <FormField label="Country" htmlFor="edit-client-country">
              <input
                id="edit-client-country"
                value={form.country}
                onChange={(event) => updateField('country', event.target.value)}
              />
            </FormField>
            <div className="form-actions">
              <button type="submit" className="button" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <Link className="button secondary" to="/clients">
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
