import { useState } from 'react'
import { Dropdown } from 'react-bootstrap'
import { cx } from '../../lib/format'
import { Avatar } from './Avatar'

export interface FilterOption<T extends string | number> {
  id: T
  label: string
  /** Icon in front of the label (e.g. the task type icon). */
  icon?: string
  iconColor?: string
  /** Shows a person's avatar instead of an icon. */
  person?: { name: string; color?: string }
}

interface FilterDropdownProps<T extends string | number> {
  label: string
  icon: string
  options: ReadonlyArray<FilterOption<T>>
  selected: ReadonlyArray<T>
  onChange: (next: T[]) => void
  searchable?: boolean
}

// A multi-select filter button: shows how many options are picked and opens a checklist.
// Used for Assignee, Type and Priority on the board (and reused by the backlog).
export function FilterDropdown<T extends string | number>({
  label,
  icon,
  options,
  selected,
  onChange,
  searchable = false,
}: FilterDropdownProps<T>) {
  const [query, setQuery] = useState('')
  const visible = query.trim() === '' ? options : options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))

  function toggle(id: T) {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  }

  return (
    <Dropdown autoClose="outside" className="ui-filter" onToggle={(open) => open || setQuery('')}>
      <Dropdown.Toggle as="button" type="button" bsPrefix="ui-filter__btn" className={cx(selected.length > 0 && 'is-active')}>
        <i className={cx('bi', icon)} aria-hidden="true" />
        {label}
        {selected.length > 0 && <span className="ui-filter__count">{selected.length}</span>}
        <i className="bi bi-chevron-down ui-filter__chev" aria-hidden="true" />
      </Dropdown.Toggle>

      <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} className="ui-filter__menu">
        {searchable && (
          <div className="ui-filter__search">
            <i className="bi bi-search" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}…`}
              aria-label={`Search ${label.toLowerCase()}`}
              autoComplete="off"
            />
          </div>
        )}
        <ul className="ui-filter__list" role="listbox" aria-multiselectable="true" aria-label={label}>
          {visible.map((o) => {
            const on = selected.includes(o.id)
            return (
              <li key={String(o.id)} role="presentation">
                <button type="button" role="option" aria-selected={on} className={cx('ui-filter__opt', on && 'is-on')} onClick={() => toggle(o.id)}>
                  <span className="ui-filter__box" aria-hidden="true">
                    <i className="bi bi-check-lg" />
                  </span>
                  {o.person ? (
                    <Avatar name={o.person.name} color={o.person.color} size={18} />
                  ) : o.icon ? (
                    <i className={cx('bi', o.icon)} style={{ color: o.iconColor }} aria-hidden="true" />
                  ) : null}
                  <span className="ui-filter__label">{o.label}</span>
                </button>
              </li>
            )
          })}
          {visible.length === 0 && <li className="ui-filter__empty">No matches</li>}
        </ul>
        {selected.length > 0 && (
          <button type="button" className="ui-filter__clear" onClick={() => onChange([])}>
            Clear {label.toLowerCase()}
          </button>
        )}
      </Dropdown.Menu>
    </Dropdown>
  )
}
