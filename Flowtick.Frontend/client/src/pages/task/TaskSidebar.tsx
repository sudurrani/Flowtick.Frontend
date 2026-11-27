import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { PersonPicker, type Person } from '../../components/ui/PersonPicker'
import { SearchSelect } from '../../components/ui/SearchSelect'
import { cx } from '../../lib/format'
import { formatHours, formatLongDate } from '../../lib/taskDates'
import { paths } from '../../routes/paths'
import type { BoardStatus, BoardTask, Priority, Sprint } from '../../types/board'
import { priorities, priorityColors, taskTypes, TYPE_EPIC } from '../../lib/taskMeta'

interface TaskSidebarProps {
  task: BoardTask
  members: ReadonlyArray<Person>
  statuses: ReadonlyArray<BoardStatus>
  sprint?: Sprint
  /** The task this sub-task belongs to (sub-task pages only). */
  parentTask?: BoardTask
  locked: boolean
  onPatch: (patch: Partial<BoardTask>) => void
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="td-field">
      <div className="td-field__label">{label}</div>
      <div className="td-field__value">{children}</div>
    </div>
  )
}

function PersonValue({ person }: { person?: Person }) {
  return person ? (
    <>
      <Avatar name={person.name} color={person.colorCode} size={22} />
      <span>{person.name}</span>
    </>
  ) : (
    <>
      <span className="bd-unassigned" aria-hidden="true">
        <i className="bi bi-person" />
      </span>
      <span className="text-secondary">Unassigned</span>
    </>
  )
}

// Estimate (typed) against time spent (the sum of the work log, so it is read-only here).
function TimeTracking({ task, locked, onPatch }: { task: BoardTask; locked: boolean; onPatch: (patch: Partial<BoardTask>) => void }) {
  const estimate = task.estimateHours ?? null
  const spent = task.spentHours ?? 0
  const pct = estimate ? Math.min(100, Math.round((spent / estimate) * 100)) : 0
  const over = estimate !== null && spent > estimate
  return (
    <div className="td-time">
      <div className="td-time__row">
        <label htmlFor="td-estimate">Estimate</label>
        <span className="td-time__input">
          <input
            id="td-estimate"
            type="number"
            min={0}
            step={0.5}
            className="td-input"
            value={estimate ?? ''}
            placeholder="–"
            disabled={locked}
            onChange={(e) => onPatch({ estimateHours: e.target.value === '' ? null : Math.max(0, Number(e.target.value)) })}
          />
          h
        </span>
      </div>
      <div className="td-time__row">
        <span>Time spent</span>
        <strong>{formatHours(spent)}</strong>
      </div>
      {estimate !== null && estimate > 0 && (
        <>
          <div className="td-time__bar" role="progressbar" aria-valuemin={0} aria-valuemax={estimate} aria-valuenow={Math.min(spent, estimate)} aria-label="Time spent against the estimate">
            <span className={cx(over && 'is-over')} style={{ width: `${pct}%` }} />
          </div>
          <div className={cx('td-time__note', over && 'is-over')}>{over ? `Over estimate by ${formatHours(spent - estimate)}` : `${formatHours(estimate - spent)} left`}</div>
        </>
      )}
      <div className="td-hint">Time spent adds up from the Work log.</div>
    </div>
  )
}

// The right-hand column of the task page: status first, then the people and the other fields.
// Status, priority and people change the task at once (the Board and Backlog show it too).
export function TaskSidebar({ task, members, statuses, sprint, parentTask, locked, onPatch }: TaskSidebarProps) {
  const person = (id: number | null) => members.find((m) => m.id === id)
  const status = statuses.find((s) => s.id === task.statusId)
  const assignee = person(task.assigneeId)
  const reviewer = person(task.reviewerId)
  const reporter = person(task.reporterId)
  const isSub = !!parentTask

  function picker(who: Person | undefined, value: number | null, role: string, onChange: (id: number | null) => void, readOnly: boolean) {
    if (readOnly) {
      return (
        <span className="td-person">
          <PersonValue person={who} />
        </span>
      )
    }
    return (
      <PersonPicker people={members} value={value} onChange={onChange} label={`${role}: ${who?.name ?? 'Unassigned'}. Change ${role.toLowerCase()}`} className="td-pick">
        <PersonValue person={who} />
      </PersonPicker>
    )
  }

  const parentType = taskTypes.find((t) => t.id === (parentTask?.typeId ?? TYPE_EPIC))
  const parentLink = task.parent && (
    <Link to={paths.task(task.parent.key, task.projectId)} className="td-parent">
      <i className={cx('bi', parentType?.icon)} style={{ color: parentType?.color }} aria-hidden="true" />
      <span className="bd-card__key">{task.parent.key}</span>
      <span className="td-parent__title">{task.parent.title}</span>
    </Link>
  )

  return (
    <aside className="td-side" aria-label="Task details">
      <SearchSelect
        className="td-status"
        options={statuses.map((s) => ({ value: String(s.id), label: s.name, dot: s.color }))}
        value={String(task.statusId)}
        onChange={(v) => onPatch({ statusId: Number(v) })}
        placeholder="Status"
        label={`Status: ${status?.name ?? 'None'}. Change status`}
        searchable={false}
        menuMinWidth={200}
        disabled={locked}
      />

      <div className="td-fields">
        <Field label="Assignee">{picker(assignee, task.assigneeId, 'Assignee', (id) => onPatch({ assigneeId: id }), locked)}</Field>
        <Field label="Reviewer">{picker(reviewer, task.reviewerId, 'Reviewer', (id) => onPatch({ reviewerId: id }), locked)}</Field>
        <Field label="Reporter">{picker(reporter, task.reporterId, 'Reporter', (id) => id !== null && onPatch({ reporterId: id }), locked)}</Field>
        <Field label="Priority">
          <SearchSelect
            className="td-prio"
            options={priorities.map((p) => ({ value: p, label: p, icon: 'bi-flag-fill', iconColor: priorityColors[p] }))}
            value={task.priority}
            onChange={(v) => onPatch({ priority: v as Priority })}
            placeholder="Priority"
            label={`Priority: ${task.priority}. Change priority`}
            searchable={false}
            menuMinWidth={170}
            disabled={locked}
          />
        </Field>
        <Field label="Labels">
          {task.labels.length > 0 && (
            <span className="td-labels">
              {task.labels.map((l) => (
                <span key={l} className="bd-card__label">
                  {l}
                </span>
              ))}
            </span>
          )}
          <button type="button" className="td-soon" disabled title="Labels will be editable once the API is connected">
            <i className="bi bi-tag" aria-hidden="true" /> Add labels <span className="ft-soon">Soon</span>
          </button>
        </Field>
        {!isSub && (
          <>
            <Field label="Due date">
              <span className="td-due">
                <input
                  type="date"
                  className="td-input"
                  value={task.dueDate ?? ''}
                  disabled={locked}
                  aria-label="Due date"
                  onChange={(e) => onPatch({ dueDate: e.target.value || null })}
                />
                {!task.dueDate && sprint && (
                  <span className="td-hint">Uses the sprint end, {formatLongDate(sprint.endDate)}</span>
                )}
                {!task.dueDate && !sprint && <span className="td-hint">No date set</span>}
              </span>
            </Field>
            <Field label="Time tracking">
              <TimeTracking task={task} locked={locked} onPatch={onPatch} />
            </Field>
          </>
        )}
        <Field label="Parent">{parentLink || <span className="text-secondary">None</span>}</Field>
        <Field label="Sprint">
          {sprint ? (
            <span className="td-sprint">
              {sprint.name}
              <span className={cx('ui-select__tag', sprint.status === 'Active' ? 'is-teal' : sprint.status === 'Planned' ? 'is-indigo' : 'is-green')}>{sprint.status}</span>
            </span>
          ) : (
            <span className="text-secondary">None</span>
          )}
        </Field>
      </div>
    </aside>
  )
}
