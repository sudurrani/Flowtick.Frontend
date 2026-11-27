import { Dropdown } from 'react-bootstrap'
import { FilterDropdown } from '../../components/ui/FilterDropdown'
import type { Person } from '../../components/ui/PersonPicker'
import { cx } from '../../lib/format'
import type { Priority, Sprint } from '../../types/board'
import { creatableTypes, priorities, taskTypes } from '../../lib/taskMeta'
import type { BoardFilters } from './useBoardFilters'

/** One-line description under each item of the Create menu. */
const typeBlurb: Record<string, string> = {
  Task: 'A unit of work',
  Bug: 'Something that is broken',
  Story: 'A feature from the user’s side',
  Epic: 'A large body of work',
}

const priorityMeta: Record<Priority, { icon: string; color: string }> = {
  High: { icon: 'bi-flag-fill', color: '#dc2626' },
  Medium: { icon: 'bi-flag-fill', color: '#d97706' },
  Low: { icon: 'bi-flag-fill', color: '#64748b' },
}

interface BoardToolbarProps {
  filters: BoardFilters
  onFilters: (next: BoardFilters) => void
  members: ReadonlyArray<Person>
  /** Sprints to choose from; only scrum boards have them. */
  sprints: Sprint[] | null
  sprintId: number | null
  onSprint: (id: number) => void
  /** Number of things the Clear button will reset (filters and the header search). */
  activeCount: number
  onClear: () => void
  onCreate: (typeId: number) => void
  onNewProject: () => void
  onNewSprint: () => void
}

export function BoardToolbar({ filters, onFilters, members, sprints, sprintId, onSprint, activeCount, onClear, onCreate, onNewProject, onNewSprint }: BoardToolbarProps) {
  const sprint = sprints?.find((s) => s.id === sprintId)

  return (
    <div className="bd-toolbar" role="toolbar" aria-label="Board filters">
      <div className="bd-toolbar__left">
        <FilterDropdown
          label="Assignee"
          icon="bi-people"
          searchable
          options={members.map((m) => ({ id: m.id, label: m.name, person: { name: m.name, color: m.colorCode } }))}
          selected={filters.assignees}
          onChange={(assignees) => onFilters({ ...filters, assignees })}
        />
        <FilterDropdown
          label="Type"
          icon="bi-funnel"
          options={taskTypes.map((t) => ({ id: t.id, label: t.name, icon: t.icon, iconColor: t.color }))}
          selected={filters.types}
          onChange={(types) => onFilters({ ...filters, types })}
        />
        <FilterDropdown
          label="Priority"
          icon="bi-bar-chart-steps"
          options={priorities.map((p) => ({ id: p, label: p, icon: priorityMeta[p].icon, iconColor: priorityMeta[p].color }))}
          selected={filters.priorities}
          onChange={(next) => onFilters({ ...filters, priorities: next as Priority[] })}
        />

        <span className="bd-toolbar__sep" aria-hidden="true" />

        <button type="button" role="switch" aria-checked={filters.onlyTitle} className={cx('bd-switch', filters.onlyTitle && 'is-on')} onClick={() => onFilters({ ...filters, onlyTitle: !filters.onlyTitle })}>
          <i className="bi bi-type" aria-hidden="true" />
          Only title
          <span className="bd-switch__track" aria-hidden="true" />
        </button>

        {sprints && (
          <>
            <span className="bd-toolbar__sep" aria-hidden="true" />
            <Dropdown className="ui-filter">
              <Dropdown.Toggle as="button" type="button" bsPrefix="ui-filter__btn" className="is-sprint" disabled={sprints.length === 0}>
                <i className="bi bi-collection" aria-hidden="true" />
                {sprint ? sprint.name : 'No sprint'}
                {sprint && <span className={cx('bd-sprintstate', `is-${sprint.status.toLowerCase()}`)}>{sprint.status}</span>}
                <i className="bi bi-chevron-down ui-filter__chev" aria-hidden="true" />
              </Dropdown.Toggle>
              <Dropdown.Menu popperConfig={{ strategy: 'fixed' }}>
                <Dropdown.Header>Sprint</Dropdown.Header>
                {sprints.map((s) => (
                  <Dropdown.Item key={s.id} as="button" type="button" active={s.id === sprintId} onClick={() => onSprint(s.id)}>
                    {s.name}
                    <span className={cx('bd-sprintstate', `is-${s.status.toLowerCase()}`)}>{s.status}</span>
                    {s.id === sprintId && <i className="bi bi-check-lg ms-auto" aria-hidden="true" />}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>
          </>
        )}

        {activeCount > 0 && (
          <button type="button" className="bd-toolbar__clear" onClick={onClear}>
            <i className="bi bi-x-circle" aria-hidden="true" /> Clear
          </button>
        )}
      </div>

      {/* No `align` prop: react-bootstrap only uses popper (which keeps the menu inside the window) when it is unset. */}
      <Dropdown>
        <Dropdown.Toggle as="button" type="button" bsPrefix="bd-create">
          <i className="bi bi-plus-lg" aria-hidden="true" />
          Create
          <span className="bd-create__sep" aria-hidden="true" />
          <i className="bi bi-chevron-down bd-create__chev" aria-hidden="true" />
        </Dropdown.Toggle>

        <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} className="bd-add__menu">
          <Dropdown.Header className="bd-add__label">
            <i className="bi bi-check2-square" aria-hidden="true" /> Task
          </Dropdown.Header>
          {creatableTypes.map((t, index) => (
            <Dropdown.Item key={t.id} as="button" type="button" className={cx('bd-add__item', index === 0 && 'bd-add__item--featured')} onClick={() => onCreate(t.id)}>
              <span className="bd-add__icon" style={{ background: `${t.color}1a`, color: t.color }} aria-hidden="true">
                <i className={cx('bi', t.icon)} />
              </span>
              <span className="bd-add__text">
                <strong>New {t.name}</strong>
                <small>{typeBlurb[t.name]}</small>
              </span>
              {index === 0 && <i className="bi bi-arrow-right bd-add__arrow" aria-hidden="true" />}
            </Dropdown.Item>
          ))}

          <Dropdown.Divider />

          <Dropdown.Header className="bd-add__label">
            <i className="bi bi-folder" aria-hidden="true" /> Project
          </Dropdown.Header>
          <Dropdown.Item as="button" type="button" className="bd-add__item bd-add__item--featured" onClick={onNewProject}>
            <span className="bd-add__icon" style={{ background: 'var(--ft-primary-50)', color: 'var(--ft-primary)' }} aria-hidden="true">
              <i className="bi bi-folder-plus" />
            </span>
            <span className="bd-add__text">
              <strong>New Project</strong>
              <small>A new workspace for a team</small>
            </span>
            <i className="bi bi-arrow-right bd-add__arrow" aria-hidden="true" />
          </Dropdown.Item>
          <Dropdown.Item as="button" type="button" className="bd-add__item" onClick={onNewSprint}>
            <span className="bd-add__icon" style={{ background: '#eef2ff', color: '#4338ca' }} aria-hidden="true">
              <i className="bi bi-collection" />
            </span>
            <span className="bd-add__text">
              <strong>New Sprint</strong>
              <small>Plan a time-boxed iteration</small>
            </span>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  )
}
