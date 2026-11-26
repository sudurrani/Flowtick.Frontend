import type { KeyboardEvent } from 'react'
import { cx } from '../../lib/format'

interface Tab<T extends string> {
  id: T
  label: string
}

interface SegTabsProps<T extends string> {
  tabs: ReadonlyArray<Tab<T>>
  value: T
  onChange: (id: T) => void
  /** Accessible name for the tab list. */
  label: string
  /** Prefix for element ids; the matching panel must use `${idPrefix}-panel`. */
  idPrefix: string
  variant?: 'pill' | 'underline'
}

// Small accessible tab list (arrow keys, roving tabindex). The parent renders the tabpanel with
// id `${idPrefix}-panel` and aria-labelledby `${idPrefix}-tab-${value}`.
export function SegTabs<T extends string>({ tabs, value, onChange, label, idPrefix, variant = 'pill' }: SegTabsProps<T>) {
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const index = tabs.findIndex((t) => t.id === value)
    let next = index
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    else return
    e.preventDefault()
    onChange(tabs[next].id)
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <div className={cx('seg-tabs', `seg-tabs--${variant}`)} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {tabs.map((tab) => {
        const selected = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            className={cx('seg-tabs__tab', selected && 'is-active')}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
