import { useDraggable } from '@dnd-kit/core'
import { Dropdown } from 'react-bootstrap'
import { Avatar } from '../../components/ui/Avatar'
import { PersonPicker, type Person } from '../../components/ui/PersonPicker'
import { cx } from '../../lib/format'
import type { BoardStatus, BoardTask, TaskType } from '../../types/board'
import { DONE_STATUS_ID } from '../../lib/taskMeta'

export interface TaskCardProps {
  task: BoardTask
  type: TaskType
  members: ReadonlyArray<Person>
  statuses: ReadonlyArray<BoardStatus>
  /** Only the title (the "Only title" toggle). */
  compact: boolean
  /** Completed sprints are read-only: no assigning, moving or dragging. */
  locked: boolean
  onOpen: (key: string) => void
  onMove: (key: string, statusId: number) => void
  onAssign: (key: string, memberId: number | null) => void
}

// Clicks and presses inside the card's own menus must not start a drag or open the task.
const stop = (e: { stopPropagation: () => void }) => e.stopPropagation()

// The card as plain markup. Also used as the floating copy while a card is being dragged.
export function TaskCardView({ task, type, members, statuses, compact, locked, onOpen, onMove, onAssign, overlay = false }: TaskCardProps & { overlay?: boolean }) {
  const assignee = members.find((m) => m.id === task.assigneeId)
  const done = task.subtasks.filter((s) => s.statusId === DONE_STATUS_ID).length
  const priorityClass = `is-${task.priority.toLowerCase()}`

  return (
    <article
      className={cx('bd-card', overlay && 'is-overlay')}
      // Clicking the card body opens the task. Menus and the avatar picker stop their own clicks.
      onClick={() => onOpen(task.key)}
    >
      <div className="bd-card__top">
        <span className="bd-card__type" title={type.name}>
          <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" />
          <span className="visually-hidden">{type.name}</span>
        </span>
        <span className="bd-card__key">{task.key}</span>

        {!overlay && (
          <Dropdown className="bd-card__menu" onClick={stop}>
            <Dropdown.Toggle as="button" type="button" bsPrefix="bd-card__dots" aria-label={`Actions for ${task.key}`} onPointerDown={stop} onMouseDown={stop} onTouchStart={stop}>
              <i className="bi bi-three-dots" aria-hidden="true" />
            </Dropdown.Toggle>
            <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} onPointerDown={stop} onMouseDown={stop} onTouchStart={stop}>
              <Dropdown.Item as="button" type="button" onClick={() => onOpen(task.key)}>
                <i className="bi bi-box-arrow-up-right" aria-hidden="true" /> Open task
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Header>Move to</Dropdown.Header>
              {statuses.map((s) => (
                <Dropdown.Item key={s.id} as="button" type="button" disabled={locked || s.id === task.statusId} onClick={() => onMove(task.key, s.id)}>
                  <span className="bd-dot" style={{ background: s.color }} aria-hidden="true" />
                  {s.name}
                  {s.id === task.statusId && <i className="bi bi-check-lg ms-auto" aria-hidden="true" />}
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown>
        )}
      </div>

      <h3 className="bd-card__title">
        <button type="button" className="bd-card__open" onClick={(e) => { e.stopPropagation(); onOpen(task.key) }} onPointerDown={stop} onMouseDown={stop} onTouchStart={stop}>
          {task.title}
        </button>
      </h3>

      {!compact && (
        <>
          {(task.parent || task.labels.length > 0) && (
            <div className="bd-card__tags">
              {task.parent && (
                <span className="bd-card__epic" title={`Epic ${task.parent.key}`}>
                  <i className="bi bi-lightning" aria-hidden="true" />
                  {task.parent.title}
                </span>
              )}
              {task.labels.map((l) => (
                <span key={l} className="bd-card__label">
                  {l}
                </span>
              ))}
            </div>
          )}

          <div className="bd-card__foot">
            <span className={cx('bd-card__prio', priorityClass)} title={`${task.priority} priority`}>
              <i className="bi bi-flag-fill" aria-hidden="true" />
              <span className="visually-hidden">{task.priority} priority</span>
            </span>
            {task.subtasks.length > 0 && (
              <span className="bd-card__subs" title="Sub-tasks done">
                <i className="bi bi-check-circle" aria-hidden="true" />
                {done}/{task.subtasks.length}
              </span>
            )}
            <span className="ms-auto">
              {locked || overlay ? (
                assignee ? <Avatar name={assignee.name} color={assignee.colorCode} size={22} /> : <span className="bd-unassigned" aria-hidden="true"><i className="bi bi-person" /></span>
              ) : (
                <PersonPicker
                  people={members}
                  value={task.assigneeId}
                  onChange={(id) => onAssign(task.key, id)}
                  label={`Assignee: ${assignee?.name ?? 'Unassigned'}. Change assignee`}
                >
                  {assignee ? <Avatar name={assignee.name} color={assignee.colorCode} size={22} /> : <span className="bd-unassigned" aria-hidden="true"><i className="bi bi-person" /></span>}
                </PersonPicker>
              )}
            </span>
          </div>
        </>
      )}
    </article>
  )
}

// Draggable wrapper: pressing and moving the card picks it up. Keyboard and touch-free users move
// cards with the "Move to" menu instead.
export function DraggableTaskCard(props: TaskCardProps) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: props.task.key, disabled: props.locked })
  return (
    <div ref={setNodeRef} className={cx('bd-drag', isDragging && 'is-dragging', !props.locked && 'can-drag')} {...listeners}>
      <TaskCardView {...props} />
    </div>
  )
}
