import { FormField } from './FormField'

type ListSearchProps = {
  name: string
  createdAt: string
  onNameChange: (value: string) => void
  onCreatedAtChange: (value: string) => void
}

export function ListSearch({
  name,
  createdAt,
  onNameChange,
  onCreatedAtChange,
}: ListSearchProps) {
  const hasFilters = Boolean(name.trim() || createdAt)

  return (
    <details className="card search-panel">
      <summary>
        <span>Search</span>
        {hasFilters ? <span className="search-active">Filters applied</span> : null}
      </summary>
      <div className="form-grid search-grid">
        <FormField label="Name" htmlFor="search-name">
          <input
            id="search-name"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder="Search by name"
          />
        </FormField>
        <FormField label="Created at" htmlFor="search-created-at">
          <input
            id="search-created-at"
            type="date"
            value={createdAt}
            onChange={(event) => onCreatedAtChange(event.target.value)}
          />
        </FormField>
      </div>
    </details>
  )
}
