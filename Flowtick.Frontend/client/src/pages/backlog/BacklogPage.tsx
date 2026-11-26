import { DndContext, DragOverlay, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core'
import { useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { SprintActionModal } from '../../components/modals/SprintActionModal'
import { useProjectData } from '../../components/shell/projectDataContext'
import { useShell } from '../../components/shell/shellContext'
import { AppToast } from '../../components/ui/AppToast'
import { cx } from '../../lib/format'
import { getMockMembers } from '../../lib/mockShell'
import { projectEntryPath } from '../../lib/projects'
import { nowMs } from '../../lib/time'
import { paths } from '../../routes/paths'
import type { BoardTask, Sprint } from '../../types/board'
import type { Project } from '../../types/project'
import { boardStatuses, taskTypes } from '../board/boardData'
import { TaskPanel } from '../board/TaskPanel'
import { sprintMetrics, sortTasks, type BacklogSort } from './backlogUtils'
import { BacklogSection } from './BacklogSection'
import { BacklogToolbar } from './BacklogToolbar'
import { SprintPanel } from './SprintPanel'
import { emptyBacklogFilters, useBacklogFilters } from './useBacklogFilters'
import '../board/board.css'
import './backlog.css'

// Replaces Project/Backlog. Design only: it runs on the shared sample data, and moves, new sprints
// and new tasks last until the page is reloaded.
export default function BacklogPage() {
  const { projectId } = useParams()
  const { projects } = useShell()
  const project = projects.find((p) => p.id === Number(projectId))

  if (!project) {
    return (
      <div className="bd-missing">
        <i className="bi bi-list-check" aria-hidden="true" />
        <h1>This project does not exist</h1>
        <p>It may have been removed, or you may not have access to it.</p>
        <Link to={paths.dashboard} className="btn btn-primary btn-sm">
          Back to the dashboard
        </Link>
      </div>
    )
  }

  const scrumBoardIds = project.boards.filter((b) => b.type === 'scrum').map((b) => b.id)
  if (scrumBoardIds.length === 0) {
    return (
      <div className="bd-missing">
        <i className="bi bi-list-check" aria-hidden="true" />
        <h1>{project.name} has no Scrum board</h1>
        <p>Backlogs and sprints belong to Scrum boards. Add one from the project menu in the sidebar.</p>
        {project.boards.length > 0 && (
          <Link to={projectEntryPath(project)} className="btn btn-primary btn-sm">
            Open the board
          </Link>
        )}
      </div>
    )
  }
  return <BacklogView key={project.id} project={project} scrumBoardIds={scrumBoardIds} />
}

function BacklogView({ project, scrumBoardIds }: { project: Project; scrumBoardIds: number[] }) {
  const { user, openCreateSprint } = useShell()
  const { tasks, sprintsOf, updateTask, addTask, moveTaskToSprint, setSprintStatus } = useProjectData()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const openKey = params.get('task')

  const members = useMemo(() => getMockMembers(project.id).map((m) => ({ id: m.id, name: m.name, colorCode: m.colorCode })), [project.id])
  const { filters, update, activeCount } = useBacklogFilters(project.id)
  const [today] = useState(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  })

  const [overrides, setOverrides] = useState<Record<string, boolean>>({})
  const [sort, setSort] = useState<BacklogSort>('default')
  const [action, setAction] = useState<{ kind: 'start' | 'complete'; sprint: Sprint } | null>(null)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const lastDragEnd = useRef(0)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
  )

  /* ---- data ---- */
  const sprints = sprintsOf(project.id)
  const boardIds = useMemo(() => new Set(scrumBoardIds), [scrumBoardIds])
  const projectTasks = useMemo(() => tasks.filter((t) => boardIds.has(t.boardId)), [tasks, boardIds])
  const activeSprints = sprints.filter((s) => s.status === 'Active')
  const plannedSprints = sprints.filter((s) => s.status === 'Planned').sort((a, b) => a.startDate.localeCompare(b.startDate))
  const completedSprints = sprints.filter((s) => s.status === 'Completed').sort((a, b) => b.endDate.localeCompare(a.endDate))
  const targets = sprints.filter((s) => s.status !== 'Completed')

  const q = query.trim().toLowerCase()
  const hasFilter = activeCount > 0 || q !== ''
  const matches = (t: BoardTask) =>
    (filters.assignees.length === 0 || (t.assigneeId !== null && filters.assignees.includes(t.assigneeId))) &&
    (filters.types.length === 0 || filters.types.includes(t.typeId)) &&
    (filters.priorities.length === 0 || filters.priorities.includes(t.priority)) &&
    (filters.statuses.length === 0 || filters.statuses.includes(t.statusId)) &&
    (q === '' || t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q))

  const inSprint = (id: number) => projectTasks.filter((t) => t.sprintId === id)
  const backlogAll = projectTasks.filter((t) => t.sprintId === null)
  const backlogShown = sortTasks(backlogAll.filter(matches), sort)

  const isOpen = (id: string, fallback: boolean) => overrides[id] ?? fallback
  const toggle = (id: string, fallback: boolean) => setOverrides((prev) => ({ ...prev, [id]: !(prev[id] ?? fallback) }))

  const openTask = openKey ? projectTasks.find((t) => t.key === openKey) : undefined
  const activeTask = activeKey ? projectTasks.find((t) => t.key === activeKey) : undefined
  const sprintName = (id: number | null) => (id === null ? 'the backlog' : (sprints.find((s) => s.id === id)?.name ?? 'a sprint'))

  /* ---- changes ---- */
  function setTaskParam(key: string | null) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      if (key) next.set('task', key)
      else next.delete('task')
      return next
    })
  }

  function openTaskPanel(key: string) {
    // A drag ends with a click on the row; ignore it so dropping does not open the task.
    if (nowMs() - lastDragEnd.current < 250) return
    setTaskParam(key)
  }

  function moveTask(key: string, sprintId: number | null) {
    const task = projectTasks.find((t) => t.key === key)
    if (!task || task.sprintId === sprintId) return
    const from = sprints.find((s) => s.id === task.sprintId)
    const to = sprints.find((s) => s.id === sprintId)
    if (from?.status === 'Completed' || to?.status === 'Completed') return
    moveTaskToSprint(key, sprintId)
    setToast(`${key} moved to ${sprintName(sprintId)}`)
    setAnnouncement(`${key} moved to ${sprintName(sprintId)}`)
  }

  function assignTask(key: string, memberId: number | null) {
    updateTask(key, { assigneeId: memberId })
    setAnnouncement(`${key} assigned to ${members.find((m) => m.id === memberId)?.name ?? 'nobody'}`)
  }

  function addBacklogTask(draft: { title: string; typeId: number }) {
    const numbers = tasks.filter((t) => t.key.startsWith(`${project.key}-`)).map((t) => Number(t.key.split('-')[1]))
    const task: BoardTask = {
      key: `${project.key}-${Math.max(0, ...numbers) + 1}`,
      title: draft.title,
      typeId: draft.typeId,
      priority: 'Medium',
      statusId: 1,
      sprintId: null,
      boardId: scrumBoardIds[0],
      assigneeId: user.id,
      reviewerId: user.id,
      reporterId: user.id,
      labels: [],
      subtasks: [],
      description: draft.title,
    }
    addTask(task) // TODO (Step 4): POST flowtick/project/{id}/tasks
    setToast(`${task.key} added to the backlog`)
  }

  function clearAll() {
    update(emptyBacklogFilters)
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete('q')
      return next
    })
  }

  function confirmAction() {
    if (!action) return
    const status = action.kind === 'start' ? 'Active' : 'Completed'
    setSprintStatus(project.id, action.sprint.id, status)
    setToast(`${action.sprint.name} ${action.kind === 'start' ? 'started' : 'completed'}`)
    setOverrides((prev) => ({ ...prev, [`sprint-${action.sprint.id}`]: action.kind === 'start' }))
    setAction(null)
  }

  /* ---- drag and drop ---- */
  function onDragEnd(e: DragEndEvent) {
    setActiveKey(null)
    lastDragEnd.current = nowMs()
    const over = e.over?.id
    if (typeof over !== 'string') return
    if (over === 'backlog') moveTask(String(e.active.id), null)
    else if (over.startsWith('sprint-')) moveTask(String(e.active.id), Number(over.slice('sprint-'.length)))
  }

  const handlers = { members, statuses: boardStatuses, targets, onOpen: openTaskPanel, onAssign: assignTask, onMove: moveTask }

  const renderSprint = (sprint: Sprint) => {
    const id = `sprint-${sprint.id}`
    const open = isOpen(id, sprint.status === 'Active')
    return (
      <SprintPanel
        key={sprint.id}
        sprint={sprint}
        tasks={inSprint(sprint.id).filter(matches)}
        allTasks={inSprint(sprint.id)}
        today={today}
        open={open}
        filtered={hasFilter}
        onToggle={() => toggle(id, sprint.status === 'Active')}
        onStart={() => setAction({ kind: 'start', sprint })}
        onComplete={() => setAction({ kind: 'complete', sprint })}
        {...handlers}
      />
    )
  }

  const actionMetrics = action ? sprintMetrics(action.sprint, inSprint(action.sprint.id), today) : null

  return (
    <div className="bl">
      <BacklogToolbar filters={filters} onFilters={update} members={members} activeCount={activeCount + (q ? 1 : 0)} onClear={clearAll} onCreateSprint={() => openCreateSprint(project)} />

      <DndContext sensors={sensors} onDragStart={(e: DragStartEvent) => setActiveKey(String(e.active.id))} onDragEnd={onDragEnd} onDragCancel={() => setActiveKey(null)}>
        <div className="bl-body">
          {sprints.length === 0 && (
            <div className="bl-nosprint">
              <i className="bi bi-collection" aria-hidden="true" />
              <div>
                <strong>No sprints yet</strong>
                <span>Create a sprint to plan work, then move backlog tasks into it.</span>
              </div>
              <button type="button" className="bd-quick__btn is-primary" onClick={() => openCreateSprint(project)}>
                Create sprint
              </button>
            </div>
          )}

          {activeSprints.map(renderSprint)}
          {plannedSprints.map(renderSprint)}

          <BacklogSection
            tasks={backlogShown}
            allTasks={backlogAll}
            open={isOpen('backlog', true)}
            filtered={hasFilter}
            sort={sort}
            onSort={setSort}
            onToggle={() => toggle('backlog', true)}
            onAddTask={addBacklogTask}
            {...handlers}
          />

          {completedSprints.length > 0 && (
            <section className="bl-group" aria-label="Completed sprints">
              <button type="button" className="bl-group__toggle" aria-expanded={isOpen('completed-group', false)} onClick={() => toggle('completed-group', false)}>
                <i className={cx('bi bi-chevron-right bl-panel__chev', isOpen('completed-group', false) && 'is-open')} aria-hidden="true" />
                Completed sprints <span className="ui-count">{completedSprints.length}</span>
              </button>
              {isOpen('completed-group', false) && <div className="bl-group__list">{completedSprints.map(renderSprint)}</div>}
            </section>
          )}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeTask && (
            <div className="bl-dragrow">
              <i className={cx('bi', (taskTypes.find((t) => t.id === activeTask.typeId) ?? taskTypes[0]).icon)} style={{ color: (taskTypes.find((t) => t.id === activeTask.typeId) ?? taskTypes[0]).color }} aria-hidden="true" />
              <span className="bd-card__key">{activeTask.key}</span>
              <span>{activeTask.title}</span>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {openTask && (
        <TaskPanel
          key={openTask.key}
          task={openTask}
          members={members}
          statuses={boardStatuses}
          sprint={sprints.find((s) => s.id === openTask.sprintId)}
          currentUserId={user.id}
          locked={sprints.find((s) => s.id === openTask.sprintId)?.status === 'Completed'}
          onUpdate={updateTask}
          onClose={() => setTaskParam(null)}
          onCopied={() => setToast('Link copied')}
        />
      )}

      {action && actionMetrics && (
        <SprintActionModal
          kind={action.kind}
          sprint={action.sprint}
          total={actionMetrics.total}
          done={actionMetrics.done}
          otherActive={action.kind === 'start' ? activeSprints.find((s) => s.id !== action.sprint.id) : undefined}
          onClose={() => setAction(null)}
          onConfirm={confirmAction}
        />
      )}

      <AppToast message={toast} onClose={() => setToast(null)} />
      <div className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  )
}
