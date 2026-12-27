import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiKeysApi } from '../api/resources'
import type { ApiKey, ApiKeyPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'
import { useAsync } from '../hooks/useAsync'
import { toDateInput } from '../utils/format'

function toForm(apiKey: ApiKey): ApiKeyPayload {
  return {
    name: apiKey.name,
    apiKey: apiKey.apiKey,
    expireDate: toDateInput(apiKey.expireDate),
    createdBy: apiKey.createdBy,
  }
}

export function ApiKeyEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const apiKeyId = Number(id)
  const { data, error, loading } = useAsync(
    () => apiKeysApi.get(apiKeyId),
    `api-key-edit-${apiKeyId}`,
  )
  const [draft, setDraft] = useState<ApiKeyPayload | null>(null)
  const [draftId, setDraftId] = useState(apiKeyId)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  if (draftId !== apiKeyId) {
    setDraftId(apiKeyId)
    setDraft(null)
    setFormError(null)
  }
  const form = draft ?? (data ? toForm(data) : null)

  function updateField<K extends keyof ApiKeyPayload>(key: K, value: ApiKeyPayload[K]) {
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
    setSaving(true)
    try {
      await apiKeysApi.update(apiKeyId, form)
      navigate('/api-keys')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not update API key')
    } finally {
      setSaving(false)
    }
  }

  if (!Number.isFinite(apiKeyId)) {
    return <StatusBanner tone="error">Invalid API key id.</StatusBanner>
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/api-keys">API Keys</Link>
          </p>
          <h1>Edit API key</h1>
          <p>Update this API key through `/web/api-keys`.</p>
        </div>
      </div>

      {loading ? <StatusBanner tone="info">Loading API key…</StatusBanner> : null}
      {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}

      {form ? (
        <article className="card">
          <h2>Update API key</h2>
          <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
            <FormField label="Name" htmlFor="edit-api-key-name" required>
              <input
                id="edit-api-key-name"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                required
              />
            </FormField>
            <FormField
              label="API key"
              htmlFor="edit-api-key-value"
              hint="Leave blank to keep the current key."
            >
              <input
                id="edit-api-key-value"
                value={form.apiKey}
                onChange={(event) => updateField('apiKey', event.target.value)}
              />
            </FormField>
            <FormField label="Expire date" htmlFor="edit-api-key-expire-date">
              <input
                id="edit-api-key-expire-date"
                type="date"
                value={form.expireDate}
                onChange={(event) => updateField('expireDate', event.target.value)}
              />
            </FormField>
            <FormField label="Created by" htmlFor="edit-api-key-created-by">
              <input
                id="edit-api-key-created-by"
                value={form.createdBy}
                onChange={(event) => updateField('createdBy', event.target.value)}
              />
            </FormField>
            <div className="form-actions">
              <button type="submit" className="button" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <Link className="button secondary" to="/api-keys">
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
