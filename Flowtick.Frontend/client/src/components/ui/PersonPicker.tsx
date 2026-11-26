import { useRef, useState, type KeyboardEvent, type ReactNode, type SyntheticEvent } from 'react'
import { cx } from '../../lib/format'
import { AnchoredMenu } from './AnchoredMenu'
import { Avatar } from './Avatar'

export interface Person {
  id: number
  name: string
  colorCode?: string
}

interface PersonPickerProps {
  people: ReadonlyArray<Person>
  value: number | null
  onChange: (id: number | null) => void
  /** Accessible name of the trigger, e.g. "Assignee: Muhammad Nauman". */
  label: string
  /** What the trigger button shows (usually an avatar). */
  children: ReactNode
  className?: string
  allowUnassigned?: boolean
}

// Stops presses on the button from starting a drag or opening the card behind it.
const stop = (e: SyntheticEvent) => e.stopPropagation()

// Searchable list of people in a dropdown: used to assign cards, quick-create tasks and the panel.
// The menu is an AnchoredMenu (a portal placed from the button's rectangle), so it opens right
// below the button even inside a table, a scrolling column or the task panel.
export function PersonPicker({ people, value, onChange, label, children, className, allowUnassigned = true }: PersonPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const buttonRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const q = query.trim().toLowerCase()
  const visible = q === '' ? people : people.filter((p) => p.name.toLowerCase().includes(q))

  function close() {
    setOpen(false)
    setQuery('')
  }

  function pick(id: number | null) {
    close()
    onChange(id)
  }

  const items = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>('.dropdown-item') ?? [])

  function onSearchKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (visible[0]) pick(visible[0].id)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      items()[0]?.focus()
    }
  }

  function onListKey(e: KeyboardEvent<HTMLUListElement>) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const all = items()
    const i = all.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown') all[Math.min(all.length - 1, i + 1)]?.focus()
    else if (i <= 0) searchRef.current?.focus()
    else all[i - 1]?.focus()
  }

  return (
    <div className={cx('ui-person', className)}>
      <button
        ref={buttonRef}
        type="button"
        className="ui-person__btn"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation()
          if (open) close()
          else setOpen(true)
        }}
        onPointerDown={stop}
        onMouseDown={stop}
        onTouchStart={stop}
      >
        {children}
      </button>

      <AnchoredMenu anchorRef={buttonRef} open={open} onClose={close} className="ui-person__menu">
        <div className="ui-filter__search">
          <i className="bi bi-search" aria-hidden="true" />
          <input ref={searchRef} autoFocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onSearchKey} placeholder="Search people…" aria-label="Search people" autoComplete="off" />
        </div>
        <ul className="ui-filter__list" ref={listRef} onKeyDown={onListKey}>
          {allowUnassigned && q === '' && (
            <li>
              <button type="button" className={cx('dropdown-item', value === null && 'active')} onClick={() => pick(null)}>
                <span className="ui-person__none" aria-hidden="true">
                  <i className="bi bi-person-dash" />
                </span>
                Unassigned
              </button>
            </li>
          )}
          {visible.map((p) => (
            <li key={p.id}>
              <button type="button" className={cx('dropdown-item', p.id === value && 'active')} onClick={() => pick(p.id)}>
                <Avatar name={p.name} color={p.colorCode} size={20} />
                {p.name}
                {p.id === value && <i className="bi bi-check-lg ms-auto" aria-hidden="true" />}
              </button>
            </li>
          ))}
          {visible.length === 0 && <li className="ui-filter__empty">No matches</li>}
        </ul>
      </AnchoredMenu>
    </div>
  )
}
