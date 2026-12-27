import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiKeysApi } from '../api/resources'
import type { ApiKeyPayload } from '../api/types'
import { FormField } from '../components/FormField'
import { StatusBanner } from '../components/StatusBanner'

const emptyForm: ApiKeyPayload = {
  name: '',
  apiKey: '',
  expireDate: '',
  createdBy: '',
}

export function ApiKeyNewPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<ApiKeyPayload>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function updateField<K extends keyof ApiKeyPayload>(key: K, value: ApiKeyPayload[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    setSaving(true)
    try {
      await apiKeysApi.create(form)
      navigate('/api-keys')
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not create API key')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">
            <Link to="/api-keys">API Keys</Link>
          </p>
          <h1>New API key</h1>
          <p>Create an API key through `/web/api-keys`.</p>
        </div>
      </div>

      <article className="card">
        <h2>Create API key</h2>
        <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
          <FormField label="Name" htmlFor="api-key-name" required>
            <input
              id="api-key-name"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              required
            />
          </FormField>
          <FormField
            label="API key"
            htmlFor="api-key-value"
            hint="Leave blank to generate a key automatically."
          >
            <input
              id="api-key-value"
              value={form.apiKey}
              onChange={(event) => updateField('apiKey', event.target.value)}
            />
          </FormField>
          <FormField label="Expire date" htmlFor="api-key-expire-date">
            <input
              id="api-key-expire-date"
              type="date"
              value={form.expireDate}
              onChange={(event) => updateField('expireDate', event.target.value)}
            />
          </FormField>
          <FormField
            label="Created by"
            htmlFor="api-key-created-by"
            hint="Leave blank to use Integra."
          >
            <input
              id="api-key-created-by"
              value={form.createdBy}
              onChange={(event) => updateField('createdBy', event.target.value)}
            />
          </FormField>
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Create API key'}
            </button>
            <Link className="button secondary" to="/api-keys">
              Cancel
            </Link>
          </div>
        </form>
        {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
      </article>
    </section>
  )
}
