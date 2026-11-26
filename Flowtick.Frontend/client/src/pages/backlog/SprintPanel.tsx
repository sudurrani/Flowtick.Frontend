import { useDroppable } from '@dnd-kit/core'
import { Avatar } from '../../components/ui/Avatar'
import type { Person } from '../../components/ui/PersonPicker'
import { cx } from '../../lib/format'
import type { BoardTask, Sprint } from '../../types/board'
import { formatDate, formatRange, plural, sprintMetrics } from './backlogUtils'
import { TaskRows, type RowHandlers } from './TaskRows'

interface SprintPanelProps extends RowHandlers {
  sprint: Sprint
  /** Tasks after the filters (what is listed). */
  tasks: BoardTask[]
  /** All tasks of the sprint (what the numbers count). */
  allTasks: BoardTask[]
  today: Date
  open: boolean
  filtered: boolean
  onToggle: () => void
  onStart: () => void
  onComplete: () => void
}

// One sprint: a header with its state and action button, and (when open) the numbers and tasks.
export function SprintPanel({ sprint, tasks, allTasks, today, open, filtered, onToggle, onStart, onComplete, ...handlers }: SprintPanelProps) {
  const completed = sprint.status === 'Completed'
  const { setNodeRef, isOver } = useDroppable({ id: `sprint-${sprint.id}`, disabled: completed })
  const m = sprintMetrics(sprint, allTasks, today)
  const tone = sprint.status.toLowerCase()
  const bodyId = `bl-sprint-${sprint.id}-body`
  const lead = handlers.members.find((p) => p.id === sprint.leadId)
  const maxLoad = Math.max(1, ...m.workload.map((w) => w.count))
  const person = (id: number): Person | undefined => handlers.members.find((p) => p.id === id)

  return (
    <section ref={setNodeRef} className={cx('bl-panel', `is-${tone}`, isOver && 'is-over')} aria-label={`${sprint.name}, ${sprint.status}`}>
      <div className="bl-panel__head">
        <button type="button" className="bl-panel__toggle" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
          <i className={cx('bi bi-chevron-right bl-panel__chev', open && 'is-open')} aria-hidden="true" />
          <span className="bl-panel__name">{sprint.name}</span>
          <span className="bl-chip">
            <i className="bi bi-calendar3" aria-hidden="true" />
            {formatRange(sprint.startDate, sprint.endDate)}
          </span>
          <span className={cx('bl-chip bl-chip--state', `is-${tone}`)}>
            <span className="bd-dot" aria-hidden="true" />
            {sprint.status}
          </span>
          {sprint.status === 'Active' && (
            <span className="bl-chip">
              <i className="bi bi-clock" aria-hidden="true" />
              {plural(m.daysLeft, 'day')} left
            </span>
          )}
          {sprint.status === 'Planned' && (
            <span className="bl-chip">
              <i className="bi bi-calendar-event" aria-hidden="true" />
              Starts in {plural(m.startsIn, 'day')}
            </span>
          )}
          <span className="bl-chip">
            <i className="bi bi-list-check" aria-hidden="true" />
            {sprint.status === 'Planned' ? plural(m.total, 'task') : `${m.done} / ${m.total} done`}
          </span>
        </button>

        <div className="bl-panel__actions">
          {sprint.status === 'Planned' && (
            <button type="button" className="bl-act is-start" onClick={onStart}>
              <i className="bi bi-play-fill" aria-hidden="true" /> Start sprint
            </button>
          )}
          {sprint.status === 'Active' && (
            <button type="button" className="bl-act is-complete" onClick={onComplete}>
              <i className="bi bi-check2-circle" aria-hidden="true" /> Complete sprint
            </button>
          )}
          {completed && (
            // The legacy Reopen button had no handler and there is no API for it yet.
            <button type="button" className="bl-act" disabled>
              <i className="bi bi-arrow-repeat" aria-hidden="true" /> Reopen <span className="ft-soon">Soon</span>
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="bl-panel__body" id={bodyId}>
          {completed && (
            <p className="bl-banner">
              <i className="bi bi-check-circle" aria-hidden="true" /> Sprint completed on {formatDate(sprint.endDate)}: {m.done} of {m.total} tasks done.
            </p>
          )}

          {(sprint.goal || lead || sprint.capacity !== null) && (
            <p className="bl-meta">
              {sprint.goal && (
                <span>
                  <i className="bi bi-bullseye" aria-hidden="true" /> {sprint.goal}
                </span>
              )}
              {lead && (
                <span>
                  <i className="bi bi-person-badge" aria-hidden="true" /> Lead {lead.name}
                </span>
              )}
              {sprint.capacity !== null && (
                <span>
                  <i className="bi bi-lightning-charge" aria-hidden="true" /> {sprint.capacity} points
                </span>
              )}
            </p>
          )}

          <div className="bl-stats">
            <div className="bl-stats__row">
              {sprint.status === 'Active' && <Stat icon="bi-clock" label="Days left" value={`${m.daysLeft} of ${m.durationDays}`} />}
              {sprint.status === 'Planned' && <Stat icon="bi-calendar-event" label="Starts in" value={plural(m.startsIn, 'day')} />}
              {completed && <Stat icon="bi-calendar-check" label="Duration" value={plural(m.durationDays, 'day')} />}
              <Stat icon="bi-list-check" label={sprint.status === 'Planned' ? 'Tasks planned' : 'Tasks'} value={sprint.status === 'Planned' ? String(m.total) : `${m.done} of ${m.total} done`} />
              <Stat icon="bi-people" label="Members" value={String(m.workload.length)} />
            </div>

            <div className="bl-progress">
              <span className="bl-progress__label">{completed ? 'Completion' : 'Task progress'}</span>
              <div className="ui-progress" role="progressbar" aria-label={`${sprint.name} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={m.percent}>
                <div className="ui-progress__bar" style={{ width: `${m.percent}%` }} />
              </div>
              <span className="bl-progress__pct">{m.percent}%</span>
            </div>

            {m.workload.length > 0 && (
              <div className="bl-workload">
                <span className="bl-workload__title">{sprint.status === 'Planned' ? 'Planned workload' : 'Workload'}</span>
                {m.workload.map((w) => {
                  const p = person(w.memberId)
                  return (
                    <div key={w.memberId} className="bl-workload__item">
                      <Avatar name={p?.name ?? '?'} color={p?.colorCode} size={20} />
                      <span className="bl-workload__name">{p?.name}</span>
                      <div className="bl-workload__bar">
                        <div style={{ width: `${(w.count / maxLoad) * 100}%` }} />
                      </div>
                      <span className="bl-workload__count">{plural(w.count, 'task')}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <TaskRows
            tasks={tasks}
            sprintId={sprint.id}
            locked={completed}
            caption={`Tasks in ${sprint.name}`}
            emptyText={filtered ? 'No tasks match the filters.' : completed ? 'No tasks were in this sprint.' : 'No tasks in this sprint yet. Drag tasks here, or use "Add to sprint" on a backlog task.'}
            {...handlers}
          />
        </div>
      )}
    </section>
  )
}

function Stat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="bl-stat">
      <i className={cx('bi', icon)} aria-hidden="true" />
      <span className="bl-stat__label">{label}</span>
      <span className="bl-stat__value">{value}</span>
    </div>
  )
}
