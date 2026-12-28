import { type FormEvent, useCallback, useRef, useState } from 'react'
import { notesApi } from '../api/resources'
import type { Note, NoteResourceType, NoteStatus } from '../api/types'
import { useAsync } from '../hooks/useAsync'
import { formatDate, tabLabel } from '../utils/format'
import { FormField } from './FormField'
import { StatusBanner } from './StatusBanner'

type NotesTab = NoteStatus

type ProfileNotesProps = {
  resourceType: NoteResourceType
  resourceId: number
}

const PAGE_SIZE = 100

export function ProfileNotes({ resourceType, resourceId }: ProfileNotesProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [tab, setTab] = useState<NotesTab>('Active')
  const [label, setLabel] = useState('')
  const [body, setBody] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const loadNotes = useCallback(
    () =>
      notesApi.list({
        resourceType,
        resourceId,
        status: tab,
        limit: PAGE_SIZE,
      }),
    [resourceId, resourceType, tab],
  )

  const loadActiveCount = useCallback(
    () =>
      notesApi.list({
        resourceType,
        resourceId,
        status: 'Active',
        limit: 1,
      }),
    [resourceId, resourceType],
  )

  const loadArchivedCount = useCallback(
    () =>
      notesApi.list({
        resourceType,
        resourceId,
        status: 'Archived',
        limit: 1,
      }),
    [resourceId, resourceType],
  )

  const { data, error, loading, reload } = useAsync(
    loadNotes,
    `notes-${resourceType}-${resourceId}-${tab}`,
  )
  const { data: activeCountPage, reload: reloadActiveCount } = useAsync(
    loadActiveCount,
    `notes-active-count-${resourceType}-${resourceId}`,
  )
  const { data: archivedCountPage, reload: reloadArchivedCount } = useAsync(
    loadArchivedCount,
    `notes-archived-count-${resourceType}-${resourceId}`,
  )

  function refreshNotes() {
    reload()
    reloadActiveCount()
    reloadArchivedCount()
  }

  function resetForm() {
    setLabel('')
    setBody('')
    setFormError(null)
  }

  function openDialog() {
    resetForm()
    dialogRef.current?.showModal()
  }

  function closeDialog() {
    dialogRef.current?.close()
    resetForm()
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = label.trim()
    const content = body.trim()
    if (!name || !content) {
      setFormError('Label and body are required')
      return
    }

    setSaving(true)
    setFormError(null)
    try {
      await notesApi.create({
        name,
        content,
        resourceType,
        resourceId,
      })
      closeDialog()
      setTab('Active')
      refreshNotes()
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not add note')
    } finally {
      setSaving(false)
    }
  }

  async function handleSetStatus(note: Note, status: NoteStatus) {
    try {
      setActionError(null)
      await notesApi.setStatus(note.id, status)
      refreshNotes()
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : status === 'Archived'
            ? 'Could not archive note'
            : 'Could not restore note',
      )
    }
  }

  const notes = data?.items ?? []
  const activeCount =
    tab === 'Active' ? (data?.total ?? activeCountPage?.total ?? 0) : (activeCountPage?.total ?? 0)
  const archivedCount =
    tab === 'Archived'
      ? (data?.total ?? archivedCountPage?.total ?? 0)
      : (archivedCountPage?.total ?? 0)

  return (
    <article className="card notes-panel">
      <div className="notes-header">
        <h2>Notes</h2>
        <button type="button" className="button" onClick={openDialog}>
          Add note
        </button>
      </div>
      <div className="tabs" role="tablist" aria-label="Notes">
        <button
          type="button"
          role="tab"
          id="notes-tab-active"
          aria-selected={tab === 'Active'}
          aria-controls="notes-panel"
          className={tab === 'Active' ? 'tab active' : 'tab'}
          onClick={() => setTab('Active')}
        >
          {tabLabel('Active', activeCount)}
        </button>
        <button
          type="button"
          role="tab"
          id="notes-tab-archived"
          aria-selected={tab === 'Archived'}
          aria-controls="notes-panel"
          className={tab === 'Archived' ? 'tab active' : 'tab'}
          onClick={() => setTab('Archived')}
        >
          {tabLabel('Archived', archivedCount)}
        </button>
      </div>

      <div
        id="notes-panel"
        role="tabpanel"
        aria-labelledby={tab === 'Active' ? 'notes-tab-active' : 'notes-tab-archived'}
      >
        {loading ? <StatusBanner tone="info">Loading notes…</StatusBanner> : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && notes.length === 0 ? (
          <p className="muted">
            {tab === 'Active' ? 'No active notes.' : 'No archived notes.'}
          </p>
        ) : null}

        {notes.length > 0 ? (
          <ul className="notes-list">
            {notes.map((note) => (
              <li key={note.id} className="note-item">
                <div className="note-item-header">
                  <h3>{note.name}</h3>
                  <button
                    type="button"
                    className="button secondary small"
                    onClick={() =>
                      void handleSetStatus(note, tab === 'Active' ? 'Archived' : 'Active')
                    }
                  >
                    {tab === 'Active' ? 'Archive' : 'Restore'}
                  </button>
                </div>
                <p className="note-body">{note.content}</p>
                <p className="muted">{formatDate(note.createdAt)}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <dialog
        ref={dialogRef}
        className="note-dialog"
        aria-labelledby="note-dialog-title"
        onClose={resetForm}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDialog()
          }
        }}
      >
        <form className="form-grid notes-form" onSubmit={(event) => void handleCreate(event)}>
          <h2 id="note-dialog-title">Add note</h2>
          <FormField label="Label" htmlFor="note-label" required>
            <input
              id="note-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Note label"
            />
          </FormField>
          <FormField label="Body" htmlFor="note-body" required>
            <textarea
              id="note-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Note body"
              rows={4}
            />
          </FormField>
          {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Adding…' : 'Add note'}
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={closeDialog}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </article>
  )
}
