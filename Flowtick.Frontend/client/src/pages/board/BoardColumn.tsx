import { useDroppable } from '@dnd-kit/core'
import type { Person } from '../../components/ui/PersonPicker'
import { cx } from '../../lib/format'
import type { BoardStatus, BoardTask } from '../../types/board'
import { taskTypes } from '../../lib/taskMeta'
import { QuickCreate } from './QuickCreate'
import { DraggableTaskCard, type TaskCardProps } from './TaskCard'

interface BoardColumnProps {
  status: BoardStatus
  tasks: BoardTask[]
  statuses: ReadonlyArray<BoardStatus>
  members: ReadonlyArray<Person>
  currentUserId: number
  compact: boolean
  locked: boolean
  /** Some filter is hiding cards, so an empty column says why. */
  filtered: boolean
  creating: boolean
  onStartCreate: () => void
  onCancelCreate: () => void
  onCreate: (draft: { title: string; typeId: number; assigneeId: number | null }) => void
  onOpen: TaskCardProps['onOpen']
  onMove: TaskCardProps['onMove']
  onAssign: TaskCardProps['onAssign']
}

export function BoardColumn({ status, tasks, statuses, members, currentUserId, compact, locked, filtered, creating, onStartCreate, onCancelCreate, onCreate, onOpen, onMove, onAssign }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: `status-${status.id}`, disabled: locked })
  const headingId = `bd-col-${status.id}`

  return (
    <section ref={setNodeRef} className={cx('bd-col', isOver && 'is-over')} aria-labelledby={headingId}>
      <header className="bd-col__head">
        <span className="bd-dot" style={{ background: status.color }} aria-hidden="true" />
        <h2 className="bd-col__title" id={headingId}>
          {status.name}
        </h2>
        <span className="bd-col__count" aria-label={`${tasks.length} tasks`}>
          {tasks.length}
        </span>
        {!locked && (
          <button type="button" className="bd-col__add" onClick={onStartCreate} aria-label={`Create a task in ${status.name}`}>
            <i className="bi bi-plus-lg" aria-hidden="true" />
          </button>
        )}
      </header>

      <div className="bd-col__body">
        {tasks.map((task) => (
          <DraggableTaskCard
            key={task.key}
            task={task}
            type={taskTypes.find((t) => t.id === task.typeId) ?? taskTypes[0]}
            members={members}
            statuses={statuses}
            compact={compact}
            locked={locked}
            onOpen={onOpen}
            onMove={onMove}
            onAssign={onAssign}
          />
        ))}

        {creating && <QuickCreate members={members} currentUserId={currentUserId} onSubmit={onCreate} onCancel={onCancelCreate} />}

        {tasks.length === 0 && !creating && <p className="bd-col__empty">{filtered ? 'No tasks match the filters' : 'No tasks'}</p>}

        {!creating && !locked && status.id === 1 && (
          <button type="button" className="bd-col__create" onClick={onStartCreate}>
            <i className="bi bi-plus-lg" aria-hidden="true" /> Create
          </button>
        )}
      </div>
    </section>
  )
}
