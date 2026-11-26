import { DndContext, DragOverlay, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core'
import { useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CreateTaskModal, type NewTaskDraft } from '../../components/modals/CreateTaskModal'
import { SprintConfirmModal, type SprintConfirmKind } from '../../components/modals/SprintConfirmModal'
import { useProjectData } from '../../components/shell/projectDataContext'
import { useShell } from '../../components/shell/shellContext'
import { AppToast } from '../../components/ui/AppToast'
import { getMockMembers } from '../../lib/mockShell'
import { nowMs } from '../../lib/time'
import { paths } from '../../routes/paths'
import type { Board, Project } from '../../types/project'
import type { BoardTask } from '../../types/board'
import { BoardColumn } from './BoardColumn'
import { boardStatuses, taskTypes } from './boardData'
import { BoardToolbar } from './BoardToolbar'
import { TaskCardView } from './TaskCard'
import { TaskPanel } from './TaskPanel'
import { emptyFilters, readSprintChoice, saveSprintChoice, useBoardFilters } from './useBoardFilters'
import './board.css'

// Replaces Board/Project. Design only: everything runs on the sample data in boardData.ts, and
// moves, assignments and new tasks last until the page is reloaded.
export default function BoardPage() {
  const { projectId, boardId } = useParams()
  const { projects } = useShell()
  const project = projects.find((p) => p.id === Number(projectId))
  const board = project?.boards.find((b) => b.id === Number(boardId))

  if (!project || !board) {
    return (
      <div className="bd-missing">
        <i className="bi bi-kanban" aria-hidden="true" />
        <h1>This board does not exist</h1>
        <p>It may have been removed, or you may not have access to it.</p>
        <Link to={paths.dashboard} className="btn btn-primary btn-sm">
          Back to the dashboard
        </Link>
      </div>
    )
  }
  // Keyed by board so switching boards starts from that board's own tasks and filters.
  return <BoardView key={board.id} project={project} board={board} />
}

function BoardView({ project, board }: { project: Project; board: Board }) {
  const { user, openProjectModal, openCreateSprint } = useShell()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const openKey = params.get('task')

  const members = useMemo(() => getMockMembers(project.id).map((m) => ({ id: m.id, name: m.name, colorCode: m.colorCode })), [project.id])
  // Tasks and sprints live in the shared project store, so the Backlog and the Board stay in step.
  const { tasks: allTasks, sprintsOf, updateTask, addTask } = useProjectData()
  const tasks = useMemo(() => allTasks.filter((t) => t.boardId === board.id), [allTasks, board.id])
  const { filters, update, activeCount } = useBoardFilters(board.id)

  const isScrum = board.type === 'scrum'
  const sprints = isScrum ? sprintsOf(project.id) : null
  const [sprintChoice, setSprintChoice] = useState<number | null>(() => readSprintChoice(board.id))
  const sprintId = sprints
    ? (sprints.find((s) => s.id === sprintChoice)?.id ?? sprints.find((s) => s.status === 'Active')?.id ?? sprints[sprints.length - 1]?.id ?? null)
    : null
  const sprint = sprints?.find((s) => s.id === sprintId)
  const locked = sprint?.status === 'Completed'

  const [creatingIn, setCreatingIn] = useState<number | null>(null)
  const [modalType, setModalType] = useState<number | null>(null)
  const [confirm, setConfirm] = useState<{ kind: SprintConfirmKind; draft: NewTaskDraft } | null>(null)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const lastDragEnd = useRef(0)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // On touch screens a quick drag scrolls the page; the card is picked up after a short press.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
  )

  /* ---- what is shown ---- */
  const q = query.trim().toLowerCase()
  const scoped = tasks.filter((t) => !isScrum || t.sprintId === sprintId)
  const visible = scoped.filter(
    (t) =>
      (filters.assignees.length === 0 || (t.assigneeId !== null && filters.assignees.includes(t.assigneeId))) &&
      (filters.types.length === 0 || filters.types.includes(t.typeId)) &&
      (filters.priorities.length === 0 || filters.priorities.includes(t.priority)) &&
      (q === '' || t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q)),
  )
  const filtered = visible.length !== scoped.length
  const clearableCount = activeCount + (q ? 1 : 0)

  const openTask = openKey ? tasks.find((t) => t.key === openKey) : undefined
  const activeTask = activeKey ? tasks.find((t) => t.key === activeKey) : undefined

  /* ---- changes ---- */
  function moveTask(key: string, statusId: number) {
    const task = tasks.find((t) => t.key === key)
    if (!task || task.statusId === statusId) return
    updateTask(key, { statusId })
    setAnnouncement(`${key} moved to ${boardStatuses.find((s) => s.id === statusId)?.name}`)
    // TODO (Step 4): PUT flowtick/tasks/{id}/status
  }

  function assignTask(key: string, memberId: number | null) {
    updateTask(key, { assigneeId: memberId })
    setAnnouncement(`${key} assigned to ${members.find((m) => m.id === memberId)?.name ?? 'nobody'}`)
    // TODO (Step 4): PUT flowtick/tasks/{id}/assignee
  }

  function setTaskParam(key: string | null) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (key) next.set('task', key)
        else next.delete('task')
        return next
      },
      { replace: false },
    )
  }

  function openTaskPanel(key: string) {
    // A drag ends with a click on the card; ignore it so dropping does not open the task.
    if (nowMs() - lastDragEnd.current < 250) return
    setTaskParam(key)
  }

  function clearAll() {
    update({ ...emptyFilters, onlyTitle: filters.onlyTitle })
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('q')
        return next
      },
      { replace: true },
    )
  }

  function createTask(draft: NewTaskDraft, kind: SprintConfirmKind | null) {
    const sameProject = allTasks.filter((t) => t.key.startsWith(`-`)).map((t) => Number(t.key.split('-')[1]))
    const number = Math.max(0, ...sameProject) + 1
    const inBacklog = isScrum && (kind === 'none' || sprintId === null)
    const task: BoardTask = {
      key: `${project.key}-${number}`,
      title: draft.title,
      typeId: draft.typeId,
      priority: draft.priority,
      statusId: draft.statusId,
      sprintId: isScrum && !inBacklog ? sprintId : null,
      boardId: board.id,
      assigneeId: draft.assigneeId,
      reviewerId: draft.reviewerId,
      reporterId: user.id,
      labels: [],
      subtasks: [],
      description: draft.description || draft.title,
    }
    addTask(task)
    setToast(inBacklog ? `${task.key} created in the backlog` : `${task.key} created`)
    // TODO (Step 4): POST flowtick/project/{id}/tasks
  }

  // Scrum boards ask first, depending on the sprint's state; kanban boards just create.
  function requestCreate(draft: NewTaskDraft) {
    if (!isScrum) return createTask(draft, null)
    const kind: SprintConfirmKind = !sprint ? 'none' : sprint.status === 'Active' ? 'active' : sprint.status === 'Planned' ? 'planned' : 'completed'
    setConfirm({ kind, draft })
  }

  function quickCreate(statusId: number, draft: { title: string; typeId: number; assigneeId: number | null }) {
    setCreatingIn(null)
    requestCreate({ ...draft, description: '', priority: 'Medium', reviewerId: null, statusId })
  }

  /* ---- drag and drop ---- */
  function onDragStart(e: DragStartEvent) {
    setActiveKey(String(e.active.id))
  }
  function onDragEnd(e: DragEndEvent) {
    setActiveKey(null)
    lastDragEnd.current = nowMs()
    const over = e.over?.id
    if (typeof over === 'string' && over.startsWith('status-')) moveTask(String(e.active.id), Number(over.slice('status-'.length)))
  }

  return (
    <div className="bd">
      <BoardToolbar
        filters={filters}
        onFilters={update}
        members={members}
        sprints={sprints}
        sprintId={sprintId}
        onSprint={(id) => {
          setSprintChoice(id)
          saveSprintChoice(board.id, id)
        }}
        activeCount={clearableCount}
        onClear={clearAll}
        onCreate={setModalType}
        onNewProject={() => openProjectModal()}
        onNewSprint={() => openCreateSprint(project)}
      />

      {locked && (
        <p className="bd-notice" role="status">
          <i className="bi bi-lock" aria-hidden="true" /> {sprint?.name} is completed. Its tasks are read-only.
        </p>
      )}
      {sprints && sprints.length === 0 && (
        <p className="bd-notice" role="status">
          <i className="bi bi-info-circle" aria-hidden="true" /> This project has no sprints yet. New tasks go to the backlog.
        </p>
      )}

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActiveKey(null)}>
        <div className="bd-columns">
          {boardStatuses.map((status) => (
            <BoardColumn
              key={status.id}
              status={status}
              tasks={visible.filter((t) => t.statusId === status.id)}
              statuses={boardStatuses}
              members={members}
              currentUserId={user.id}
              compact={filters.onlyTitle}
              locked={locked}
              filtered={filtered}
              creating={creatingIn === status.id}
              onStartCreate={() => setCreatingIn(status.id)}
              onCancelCreate={() => setCreatingIn(null)}
              onCreate={(draft) => quickCreate(status.id, draft)}
              onOpen={openTaskPanel}
              onMove={moveTask}
              onAssign={assignTask}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeTask && (
            <TaskCardView
              task={activeTask}
              type={taskTypes.find((t) => t.id === activeTask.typeId) ?? taskTypes[0]}
              members={members}
              statuses={boardStatuses}
              compact={filters.onlyTitle}
              locked
              overlay
              onOpen={() => undefined}
              onMove={() => undefined}
              onAssign={() => undefined}
            />
          )}
        </DragOverlay>
      </DndContext>

      {openTask && (
        <TaskPanel
          key={openTask.key}
          task={openTask}
          members={members}
          statuses={boardStatuses}
          sprint={sprints?.find((s) => s.id === openTask.sprintId)}
          currentUserId={user.id}
          locked={isScrum && sprints?.find((s) => s.id === openTask.sprintId)?.status === 'Completed'}
          onUpdate={updateTask}
          onClose={() => setTaskParam(null)}
          onCopied={() => setToast('Link copied')}
        />
      )}

      {modalType !== null && (
        <CreateTaskModal
          initialTypeId={modalType}
          members={members}
          currentUserId={user.id}
          onClose={() => setModalType(null)}
          onCreate={(draft) => {
            setModalType(null)
            requestCreate(draft)
          }}
        />
      )}

      {confirm && (
        <SprintConfirmModal
          kind={confirm.kind}
          sprintName={sprint?.name ?? ''}
          projectName={project.name}
          onClose={() => setConfirm(null)}
          onConfirm={() => {
            createTask(confirm.draft, confirm.kind)
            setConfirm(null)
          }}
        />
      )}

      <AppToast message={toast} onClose={() => setToast(null)} />
      <div className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  )
}
