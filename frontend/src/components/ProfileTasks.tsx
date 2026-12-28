import { type FormEvent, useCallback, useRef, useState } from 'react'
import { tasksApi } from '../api/resources'
import type { NoteResourceType, Task, TaskStatus } from '../api/types'
import { useAsync } from '../hooks/useAsync'
import { formatDate, tabLabel } from '../utils/format'
import { FormField } from './FormField'
import { StatusBanner } from './StatusBanner'

type TasksTab = TaskStatus

type ProfileTasksProps = {
  resourceType: NoteResourceType
  resourceId: number
}

const PAGE_SIZE = 100

export function ProfileTasks({ resourceType, resourceId }: ProfileTasksProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [tab, setTab] = useState<TasksTab>('Active')
  const [label, setLabel] = useState('')
  const [body, setBody] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const loadTasks = useCallback(
    () =>
      tasksApi.list({
        resourceType,
        resourceId,
        status: tab,
        limit: PAGE_SIZE,
      }),
    [resourceId, resourceType, tab],
  )

  const loadActiveCount = useCallback(
    () =>
      tasksApi.list({
        resourceType,
        resourceId,
        status: 'Active',
        limit: 1,
      }),
    [resourceId, resourceType],
  )

  const loadArchivedCount = useCallback(
    () =>
      tasksApi.list({
        resourceType,
        resourceId,
        status: 'Archived',
        limit: 1,
      }),
    [resourceId, resourceType],
  )

  const { data, error, loading, reload } = useAsync(
    loadTasks,
    `tasks-${resourceType}-${resourceId}-${tab}`,
  )
  const { data: activeCountPage, reload: reloadActiveCount } = useAsync(
    loadActiveCount,
    `tasks-active-count-${resourceType}-${resourceId}`,
  )
  const { data: archivedCountPage, reload: reloadArchivedCount } = useAsync(
    loadArchivedCount,
    `tasks-archived-count-${resourceType}-${resourceId}`,
  )

  function refreshTasks() {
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
      await tasksApi.create({
        name,
        content,
        resourceType,
        resourceId,
      })
      closeDialog()
      setTab('Active')
      refreshTasks()
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not add task')
    } finally {
      setSaving(false)
    }
  }

  async function handleSetStatus(task: Task, status: TaskStatus) {
    try {
      setActionError(null)
      await tasksApi.setStatus(task.id, status)
      refreshTasks()
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : status === 'Archived'
            ? 'Could not archive task'
            : 'Could not restore task',
      )
    }
  }

  const tasks = data?.items ?? []
  const activeCount =
    tab === 'Active' ? (data?.total ?? activeCountPage?.total ?? 0) : (activeCountPage?.total ?? 0)
  const archivedCount =
    tab === 'Archived'
      ? (data?.total ?? archivedCountPage?.total ?? 0)
      : (archivedCountPage?.total ?? 0)

  return (
    <article className="card tasks-panel">
      <div className="tasks-header">
        <h2>Tasks</h2>
        <button type="button" className="button" onClick={openDialog}>
          Add task
        </button>
      </div>
      <div className="tabs" role="tablist" aria-label="Tasks">
        <button
          type="button"
          role="tab"
          id="tasks-tab-active"
          aria-selected={tab === 'Active'}
          aria-controls="tasks-panel"
          className={tab === 'Active' ? 'tab active' : 'tab'}
          onClick={() => setTab('Active')}
        >
          {tabLabel('Active', activeCount)}
        </button>
        <button
          type="button"
          role="tab"
          id="tasks-tab-archived"
          aria-selected={tab === 'Archived'}
          aria-controls="tasks-panel"
          className={tab === 'Archived' ? 'tab active' : 'tab'}
          onClick={() => setTab('Archived')}
        >
          {tabLabel('Archived', archivedCount)}
        </button>
      </div>

      <div
        id="tasks-panel"
        role="tabpanel"
        aria-labelledby={tab === 'Active' ? 'tasks-tab-active' : 'tasks-tab-archived'}
      >
        {loading ? <StatusBanner tone="info">Loading tasks…</StatusBanner> : null}
        {error ? <StatusBanner tone="error">{error}</StatusBanner> : null}
        {actionError ? <StatusBanner tone="error">{actionError}</StatusBanner> : null}
        {!loading && tasks.length === 0 ? (
          <p className="muted">
            {tab === 'Active' ? 'No active tasks.' : 'No archived tasks.'}
          </p>
        ) : null}

        {tasks.length > 0 ? (
          <ul className="tasks-list">
            {tasks.map((task) => (
              <li key={task.id} className="task-item">
                <div className="task-item-header">
                  <h3>{task.name}</h3>
                  <button
                    type="button"
                    className="button secondary small"
                    onClick={() =>
                      void handleSetStatus(task, tab === 'Active' ? 'Archived' : 'Active')
                    }
                  >
                    {tab === 'Active' ? 'Archive' : 'Restore'}
                  </button>
                </div>
                <p className="task-body">{task.content}</p>
                <p className="muted">{formatDate(task.createdAt)}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <dialog
        ref={dialogRef}
        className="task-dialog"
        aria-labelledby="task-dialog-title"
        onClose={resetForm}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDialog()
          }
        }}
      >
        <form className="form-grid tasks-form" onSubmit={(event) => void handleCreate(event)}>
          <h2 id="task-dialog-title">Add task</h2>
          <FormField label="Label" htmlFor="task-label" required>
            <input
              id="task-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Task label"
            />
          </FormField>
          <FormField label="Body" htmlFor="task-body" required>
            <textarea
              id="task-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Task body"
              rows={4}
            />
          </FormField>
          {formError ? <StatusBanner tone="error">{formError}</StatusBanner> : null}
          <div className="form-actions">
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Adding…' : 'Add task'}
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
