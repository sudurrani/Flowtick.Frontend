import { useDraggable } from '@dnd-kit/core'
import { Avatar } from '../../components/ui/Avatar'
import { PersonPicker, type Person } from '../../components/ui/PersonPicker'
import { SearchSelect, type SearchSelectOption } from '../../components/ui/SearchSelect'
import { cx } from '../../lib/format'
import type { BoardStatus, BoardTask, Sprint } from '../../types/board'
import { priorityColors, taskTypes } from '../../lib/taskMeta'

// Clicks and presses inside a row's own controls must not start a drag or open the task.
const stop = (e: { stopPropagation: () => void }) => e.stopPropagation()

export interface RowHandlers {
  members: ReadonlyArray<Person>
  statuses: ReadonlyArray<BoardStatus>
  /** Sprints a task can be moved into (completed sprints are locked). */
  targets: ReadonlyArray<Sprint>
  onOpen: (key: string) => void
  onAssign: (key: string, memberId: number | null) => void
  /** Move to a sprint, or back to the backlog (null). */
  onMove: (key: string, sprintId: number | null) => void
}

interface TaskRowsProps extends RowHandlers {
  tasks: BoardTask[]
  /** The sprint these rows are in (null for the backlog). */
  sprintId: number | null
  /** Completed sprints are read-only: no dragging, assigning or moving. */
  locked: boolean
  emptyText: string
  caption: string
}

function TaskRow({ task, sprintId, locked, members, statuses, targets, onOpen, onAssign, onMove }: RowHandlers & { task: BoardTask; sprintId: number | null; locked: boolean }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.key, disabled: locked })
  const type = taskTypes.find((t) => t.id === task.typeId) ?? taskTypes[0]
  const status = statuses.find((s) => s.id === task.statusId)
  const assignee = members.find((m) => m.id === task.assigneeId)
  const moveOptions: SearchSelectOption[] = targets
    .filter((s) => s.id !== sprintId)
    .map((s) => ({ value: String(s.id), label: s.name, tag: { text: s.status, tone: s.status === 'Active' ? 'teal' : 'indigo' } }))
  if (sprintId !== null) moveOptions.push({ value: 'backlog', label: 'Backlog', icon: 'bi-inbox' })

  const person = assignee ? (
    <>
      <Avatar name={assignee.name} color={assignee.colorCode} size={22} />
      <span className="bl-person__name">{assignee.name}</span>
    </>
  ) : (
    <>
      <span className="bd-unassigned" aria-hidden="true">
        <i className="bi bi-person" />
      </span>
      <span className="bl-person__name text-secondary">Unassigned</span>
    </>
  )

  return (
    <tr ref={setNodeRef} className={cx('bl-row', isDragging && 'is-dragging', !locked && 'can-drag')} {...listeners} onClick={() => onOpen(task.key)}>
      <td>
        <div className="bl-title">
          <span className="bd-card__type" title={type.name}>
            <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" />
            <span className="visually-hidden">{type.name}</span>
          </span>
          <span className="bd-card__key">{task.key}</span>
          <button type="button" className="bl-open" onClick={(e) => { e.stopPropagation(); onOpen(task.key) }} onPointerDown={stop} onMouseDown={stop} onTouchStart={stop}>
            {task.title}
          </button>
          {task.parent && (
            <span className="bd-card__epic bl-epic" title={`Epic ${task.parent.key}`}>
              <i className="bi bi-lightning" aria-hidden="true" />
              {task.parent.title}
            </span>
          )}
        </div>
      </td>
      <td className="bl-col-prio">
        <span className="bl-prio" style={{ color: priorityColors[task.priority] }}>
          <i className="bi bi-flag-fill" aria-hidden="true" />
          {task.priority}
        </span>
      </td>
      <td className="bl-col-assignee">
        {locked ? (
          <span className="bl-person">{person}</span>
        ) : (
          <PersonPicker people={members} value={task.assigneeId} onChange={(id) => onAssign(task.key, id)} label={`Assignee: ${assignee?.name ?? 'Unassigned'}. Change assignee`} className="bl-person-pick">
            {person}
          </PersonPicker>
        )}
      </td>
      <td className="bl-col-status">
        <span className="bl-status">
          <span className="bd-dot" style={{ background: status?.color }} aria-hidden="true" />
          {status?.name}
        </span>
      </td>
      <td className="bl-col-move">
        {locked ? (
          <span className="text-secondary">Locked</span>
        ) : (
          <SearchSelect
            className="bl-move"
            options={moveOptions}
            value={null}
            onChange={(v) => onMove(task.key, v === 'backlog' ? null : Number(v))}
            placeholder={sprintId === null ? 'Add to sprint…' : 'Move to…'}
            searchPlaceholder={sprintId === null ? 'Search sprints…' : 'Search sprints or backlog…'}
            label={`Move ${task.key} to…`}
          />
        )}
      </td>
    </tr>
  )
}

// The task table used by every sprint panel and by the backlog.
export function TaskRows({ tasks, sprintId, locked, emptyText, caption, ...handlers }: TaskRowsProps) {
  if (tasks.length === 0) return <p className="bl-empty">{emptyText}</p>
  return (
    <div className="bl-tablewrap">
      <table className="ui-table bl-table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col" className="bl-col-prio">
              Priority
            </th>
            <th scope="col" className="bl-col-assignee">
              Assignee
            </th>
            <th scope="col" className="bl-col-status">
              Status
            </th>
            <th scope="col" className="bl-col-move">
              {locked ? 'Sprint' : sprintId === null ? 'Add to sprint' : 'Move to'}
            </th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <TaskRow key={task.key} task={task} sprintId={sprintId} locked={locked} {...handlers} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
