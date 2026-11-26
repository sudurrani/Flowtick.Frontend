import { useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react'
import { cx } from '../../lib/format'
import { AnchoredMenu } from './AnchoredMenu'
import { Avatar } from './Avatar'

export interface SearchSelectOption {
  value: string
  label: string
  /** Bootstrap icon class shown before the label, e.g. "bi-inbox". */
  icon?: string
  /** Colour of the icon (e.g. a task type's colour). */
  iconColor?: string
  /** A coloured dot instead of an icon (e.g. a board status). */
  dot?: string
  /** A person's avatar instead of an icon. */
  avatar?: { name: string; color?: string }
  /** Small coloured tag after the label (e.g. a sprint's state). */
  tag?: { text: string; tone: 'teal' | 'indigo' | 'green' | 'slate' }
}

interface SearchSelectProps {
  options: ReadonlyArray<SearchSelectOption>
  /** Selected value, or null to show the placeholder. */
  value: string | null
  onChange: (value: string) => void
  placeholder: string
  /** Accessible name of the trigger. */
  label: string
  searchPlaceholder?: string
  /** Show the search box (default). Turn off for short lists such as task types. */
  searchable?: boolean
  disabled?: boolean
  /** id of the trigger, so a <label htmlFor> can point at it. */
  id?: string
  /** Full-width form field (dialogs) instead of the compact table control. */
  block?: boolean
  /** Minimum width of the open menu in px (default 220). */
  menuMinWidth?: number
  className?: string
}

// Stops presses on the button from starting a drag or opening the task of the row behind it.
const stop = (e: SyntheticEvent) => e.stopPropagation()

// A select2-style single select: a boxed trigger that opens a menu with a search field. Typing
// filters the list, Enter picks the first match, ArrowDown / ArrowUp move through the list and
// Escape closes it. The menu is an AnchoredMenu (a portal placed from the button's rectangle).
export function SearchSelect({ options, value, onChange, placeholder, label, searchPlaceholder = 'Search…', searchable = true, disabled, id, block, menuMinWidth, className }: SearchSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const buttonRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const q = query.trim().toLowerCase()
  const visible = q === '' ? options : options.filter((o) => o.label.toLowerCase().includes(q))
  const selected = options.find((o) => o.value === value)

  function close() {
    setOpen(false)
    setQuery('')
  }

  function pick(v: string) {
    close()
    onChange(v)
  }

  const items = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>('.dropdown-item') ?? [])

  function onSearchKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (visible[0]) pick(visible[0].value)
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
    <div className={cx('ui-select', block && 'ui-select--block', className)}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        className="ui-select__btn"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation()
          if (open) close()
          else setOpen(true)
        }}
        onPointerDown={stop}
        onMouseDown={stop}
        onTouchStart={stop}
      >
        {selected?.avatar && <Avatar name={selected.avatar.name} color={selected.avatar.color} size={block ? 22 : 18} />}
        {selected?.dot && <span className="ui-select__dot" style={{ background: selected.dot }} aria-hidden="true" />}
        {selected?.icon && <i className={cx('bi', selected.icon)} style={{ color: selected.iconColor }} aria-hidden="true" />}
        <span className={cx('ui-select__value', !selected && 'is-placeholder')}>{selected ? selected.label : placeholder}</span>
        <i className="bi bi-chevron-down ui-select__chev" aria-hidden="true" />
      </button>

      <AnchoredMenu anchorRef={buttonRef} open={open} onClose={close} className={cx('ui-select__menu', block && 'ui-select__menu--lg')} minWidth={menuMinWidth}>
        {searchable && (
        <div className="ui-filter__search">
          <i className="bi bi-search" aria-hidden="true" />
          <input ref={searchRef} autoFocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onSearchKey} placeholder={searchPlaceholder} aria-label={searchPlaceholder} autoComplete="off" />
        </div>
        )}
        <ul className="ui-filter__list" ref={listRef} onKeyDown={onListKey}>
          {visible.map((o, i) => (
            <li key={o.value}>
              <button type="button" className={cx('dropdown-item', o.value === value && 'active')} onClick={() => pick(o.value)} autoFocus={!searchable && (o.value === value || (value === null && i === 0))}>
                {o.avatar && <Avatar name={o.avatar.name} color={o.avatar.color} size={20} />}
                {o.dot && <span className="ui-select__dot" style={{ background: o.dot }} aria-hidden="true" />}
                {o.icon && <i className={cx('bi', o.icon)} style={{ color: o.iconColor }} aria-hidden="true" />}
                <span className="ui-filter__label">{o.label}</span>
                {o.tag && <span className={cx('ui-select__tag', `is-${o.tag.tone}`)}>{o.tag.text}</span>}
                {o.value === value && <i className="bi bi-check-lg ui-select__check" aria-hidden="true" />}
              </button>
            </li>
          ))}
          {visible.length === 0 && <li className="ui-filter__empty">No matches</li>}
        </ul>
      </AnchoredMenu>
    </div>
  )
}
