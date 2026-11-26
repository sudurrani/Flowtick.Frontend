import { FilterDropdown } from '../../components/ui/FilterDropdown'
import type { Person } from '../../components/ui/PersonPicker'
import type { Priority } from '../../types/board'
import { boardStatuses, priorities, priorityColors, taskTypes } from '../board/boardData'
import type { BacklogFilters } from './useBacklogFilters'

interface BacklogToolbarProps {
  filters: BacklogFilters
  onFilters: (next: BacklogFilters) => void
  members: ReadonlyArray<Person>
  /** Number of things Clear will reset (filters and the header search). */
  activeCount: number
  onClear: () => void
  onCreateSprint: () => void
}

export function BacklogToolbar({ filters, onFilters, members, activeCount, onClear, onCreateSprint }: BacklogToolbarProps) {
  return (
    <div className="bd-toolbar bl-toolbar" role="toolbar" aria-label="Backlog filters">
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
          options={priorities.map((p) => ({ id: p, label: p, icon: 'bi-flag-fill', iconColor: priorityColors[p] }))}
          selected={filters.priorities}
          onChange={(next) => onFilters({ ...filters, priorities: next as Priority[] })}
        />
        <FilterDropdown
          label="Status"
          icon="bi-circle-half"
          options={boardStatuses.map((s) => ({ id: s.id, label: s.name, icon: 'bi-circle-fill', iconColor: s.color }))}
          selected={filters.statuses}
          onChange={(statuses) => onFilters({ ...filters, statuses })}
        />
        {activeCount > 0 && (
          <button type="button" className="bd-toolbar__clear" onClick={onClear}>
            <i className="bi bi-x-circle" aria-hidden="true" /> Clear
          </button>
        )}
      </div>

      <button type="button" className="bd-create" onClick={onCreateSprint}>
        <i className="bi bi-plus-lg" aria-hidden="true" />
        Create sprint
      </button>
    </div>
  )
}
