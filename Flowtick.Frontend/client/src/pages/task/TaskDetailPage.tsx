import { useState, type KeyboardEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProjectData } from '../../components/shell/projectDataContext'
import { useShell } from '../../components/shell/shellContext'
import { ActivityFeed } from '../../components/task/ActivityFeed'
import { AppToast } from '../../components/ui/AppToast'
import { SearchSelect } from '../../components/ui/SearchSelect'
import { cx } from '../../lib/format'
import { getMockMembers } from '../../lib/mockShell'
import { paths } from '../../routes/paths'
import type { BoardTask, SubTask } from '../../types/board'
import type { Project } from '../../types/project'
import '../backlog/backlog.css'
import { boardStatuses, taskTypes } from '../board/boardData'
import { Attachments } from './Attachments'
import { ChildItems } from './ChildItems'
import { DescriptionSection } from './DescriptionSection'
import { TaskSidebar } from './TaskSidebar'
import './task-detail.css'

const SUB_TYPE_ID = taskTypes.find((t) => t.name === 'Sub-task')?.id ?? 5
const EPIC_TYPE_ID = taskTypes.find((t) => t.name === 'Epic')?.id ?? 4
// Types a task can be switched between from this page (epics and sub-tasks keep theirs).
const switchableTypes = taskTypes.filter((t) => t.name === 'Task' || t.name === 'Bug' || t.name === 'Story')

interface Resolved {
  task: BoardTask
  /** Set on a sub-task page: the task it belongs to. Sub-tasks are stored inside their parent. */
  parentTask?: BoardTask
}

// Finds the task for the address: a task key (ERP-31) or a sub-task key (ERP-29.1).
function resolveTask(key: string, tasks: BoardTask[]): Resolved | null {
  const found = tasks.find((t) => t.key === key)
  if (found) return { task: found }
  const parentKey = /^(.+)\.\d+$/.exec(key)?.[1]
  const parentTask = parentKey ? tasks.find((t) => t.key === parentKey) : undefined
  const sub = parentTask?.subtasks.find((s) => s.key === key)
  if (!parentTask || !sub) return null
  return {
    parentTask,
    task: {
      key: sub.key,
      title: sub.title,
      typeId: SUB_TYPE_ID,
      priority: sub.priority ?? parentTask.priority,
      statusId: sub.statusId,
      sprintId: parentTask.sprintId,
      boardId: parentTask.boardId,
      assigneeId: sub.assigneeId === undefined ? parentTask.assigneeId : sub.assigneeId,
      reviewerId: parentTask.reviewerId,
      reporterId: parentTask.reporterId,
      labels: [],
      parent: { key: parentTask.key, title: parentTask.title },
      subtasks: [],
      description: sub.description ?? '',
    },
  }
}

function NotFound({ text }: { text: string }) {
  return (
    <div className="bd-missing">
      <i className="bi bi-question-circle" aria-hidden="true" />
      <h1>This task does not exist</h1>
      <p>{text}</p>
      <Link to={paths.dashboard} className="btn btn-primary btn-sm">
        Back to the dashboard
      </Link>
    </div>
  )
}

// Task detail as a full page (the side panel on the Board and Backlog shows the short version).
// Design only: edits change the shared in-memory store, so the Board and the Backlog show them too.
// TODO (Step 4): flowtick/tasks/{id} (GET), PUT flowtick/project/{id}/tasks/{id} for title and
// description, and one call per field: .../status, .../assignee, .../reviewer, .../reporter, .../parent.
export default function TaskDetailPage() {
  const { taskId = '' } = useParams()
  const { tasks } = useProjectData()
  const { projects } = useShell()
  const key = decodeURIComponent(taskId)
  const resolved = resolveTask(key, tasks)
  const project = resolved && projects.find((p) => p.boards.some((b) => b.id === resolved.task.boardId))

  if (!resolved || !project) return <NotFound text={`There is no task "${key}", or you do not have access to its project.`} />
  // The key restarts the page state (title, editors, attachments) when you open another task.
  return <TaskDetailView key={key} task={resolved.task} parentTask={resolved.parentTask} project={project} />
}

function TaskDetailView({ task, parentTask, project }: { task: BoardTask; parentTask?: BoardTask; project: Project }) {
  const { user } = useShell()
  const { tasks, updateTask, sprintsOf } = useProjectData()
  const [toast, setToast] = useState<string | null>(null)
  const [title, setTitle] = useState(task.title)

  const members = getMockMembers(project.id).map((m) => ({ id: m.id, name: m.name, colorCode: m.colorCode }))
  const sprint = sprintsOf(project.id).find((s) => s.id === task.sprintId)
  const locked = sprint?.status === 'Completed'
  const board = project.boards.find((b) => b.id === task.boardId)
  const type = taskTypes.find((t) => t.id === task.typeId) ?? taskTypes[0]
  const isSub = !!parentTask
  const isEpic = task.typeId === EPIC_TYPE_ID

  // A sub-task lives inside its parent, so its edits are written there.
  function patch(p: Partial<BoardTask>) {
    if (!parentTask) {
      updateTask(task.key, p)
      return
    }
    const change: Partial<SubTask> = {}
    if (p.title !== undefined) change.title = p.title
    if (p.statusId !== undefined) change.statusId = p.statusId
    if (p.priority !== undefined) change.priority = p.priority
    if (p.assigneeId !== undefined) change.assigneeId = p.assigneeId
    if (p.description !== undefined) change.description = p.description
    updateTask(parentTask.key, { subtasks: parentTask.subtasks.map((s) => (s.key === task.key ? { ...s, ...change } : s)) })
  }

  function commitTitle() {
    const next = title.trim()
    if (next === '') setTitle(task.title)
    else if (next !== task.title) {
      patch({ title: next })
      setToast('Title saved')
    }
  }

  function onTitleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') e.currentTarget.blur()
    else if (e.key === 'Escape') {
      setTitle(task.title)
      e.currentTarget.blur()
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setToast('Link copied')
    } catch {
      // Clipboard can be blocked; nothing to do.
    }
  }

  const epics = tasks.filter((t) => t.typeId === EPIC_TYPE_ID && t.key !== task.key && project.boards.some((b) => b.id === t.boardId))
  const epicOptions = [{ value: '', label: 'No epic', icon: 'bi-dash-circle' }, ...epics.map((e) => ({ value: e.key, label: `${e.key} · ${e.title}`, icon: 'bi-lightning', iconColor: '#8b5cf6' }))]
  const inBacklog = board?.type === 'scrum' && task.sprintId === null
  const whereTo = inBacklog ? paths.backlog(project.id) : board ? paths.board(project.id, board.id) : null

  return (
    <div className="td">
      <div className="td-top">
        <div className="td-top__left">
          {isSub && task.parent && (
            <>
              <Link to={paths.task(task.parent.key)} className="td-crumb" title={task.parent.title}>
                <i className="bi bi-arrow-up-left" aria-hidden="true" /> {task.parent.key}
              </Link>
              <i className="bi bi-slash-lg td-top__slash" aria-hidden="true" />
            </>
          )}
          {!isSub && !isEpic && (
            <>
              <SearchSelect
                className="td-epic"
                options={epicOptions}
                value={task.parent?.key ?? null}
                onChange={(v) => {
                  const epic = epics.find((e) => e.key === v)
                  patch({ parent: epic ? { key: epic.key, title: epic.title } : undefined })
                  setToast(epic ? `Moved under ${epic.key}` : 'Epic removed')
                }}
                placeholder="No epic"
                label={`Epic: ${task.parent?.key ?? 'none'}. Change epic`}
                searchPlaceholder="Search epics…"
                menuMinWidth={320}
                disabled={locked}
              />
              <i className="bi bi-slash-lg td-top__slash" aria-hidden="true" />
            </>
          )}
          {!isSub && !isEpic && !locked ? (
            <SearchSelect
              className="td-type"
              options={switchableTypes.map((t) => ({ value: String(t.id), label: t.name, icon: t.icon, iconColor: t.color }))}
              value={String(task.typeId)}
              onChange={(v) => {
                patch({ typeId: Number(v) })
                setToast('Type changed')
              }}
              placeholder="Type"
              label={`Type: ${type.name}. Change type`}
              searchable={false}
              menuMinWidth={150}
            />
          ) : (
            <span className="td-type-static">
              <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" /> {type.name}
            </span>
          )}
          <span className="td-key">{task.key}</span>
        </div>
        <div className="td-top__right">
          <button type="button" className="td-btn" onClick={copyLink}>
            <i className="bi bi-link-45deg" aria-hidden="true" /> Copy link
          </button>
          {whereTo && (
            <Link to={whereTo} className="td-btn">
              <i className={cx('bi', inBacklog ? 'bi-list-check' : 'bi-kanban')} aria-hidden="true" /> {inBacklog ? 'View in backlog' : 'View on board'}
            </Link>
          )}
        </div>
      </div>

      {locked && (
        <p className="bd-panel__locked" role="status">
          <i className="bi bi-lock" aria-hidden="true" /> {sprint?.name} is completed, so this task is read-only.
        </p>
      )}

      <div className="td-grid">
        <div className="td-main">
          <input
            className="td-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={onTitleKey}
            readOnly={locked}
            aria-label="Task title"
            autoComplete="off"
          />

          <DescriptionSection
            html={task.description}
            locked={locked}
            onSave={(html) => {
              patch({ description: html })
              setToast('Description saved')
            }}
          />

          <Attachments disabled={locked} onNotice={setToast} />

          {!isSub && <ChildItems task={task} project={project} members={members} statuses={boardStatuses} currentUserId={user.id} locked={locked} onNotice={setToast} />}

          <section className="td-sec" aria-labelledby="td-link-title">
            <div className="td-sec__head">
              <h3 className="td-sec__title" id="td-link-title">
                Linked work items
              </h3>
            </div>
            <button type="button" className="td-soon" disabled title="Linking work items will be available once the API is connected">
              <i className="bi bi-link-45deg" aria-hidden="true" /> Add linked work item <span className="ft-soon">Soon</span>
            </button>
          </section>

          <ActivityFeed members={members} currentUserId={user.id} locked={locked} spentHours={task.spentHours} composer="rich" idPrefix="td-act" />
        </div>

        <TaskSidebar task={task} members={members} statuses={boardStatuses} sprint={sprint} parentTask={parentTask} locked={locked} onPatch={patch} />
      </div>

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
