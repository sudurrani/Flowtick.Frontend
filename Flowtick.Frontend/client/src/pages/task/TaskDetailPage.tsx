import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { uploadAttachment, type TaskDetail } from '../../api/taskDetail'
import { useProjectData } from '../../components/shell/projectDataContext'
import { useShell } from '../../components/shell/shellContext'
import { ActivityFeed } from '../../components/task/ActivityFeed'
import { AppToast } from '../../components/ui/AppToast'
import { SearchSelect } from '../../components/ui/SearchSelect'
import { ErrorPanel, LoadingPanel } from '../../components/ui/StatePanel'
import { queryKeys, useTaskDetail } from '../../hooks/queries'
import { useMemberOptions } from '../../hooks/useMemberOptions'
import { cx } from '../../lib/format'
import { boardStatuses, taskTypes, TYPE_EPIC, TYPE_SUBTASK } from '../../lib/taskMeta'
import { paths } from '../../routes/paths'
import type { BoardTask } from '../../types/board'
import type { Project } from '../../types/project'
import '../backlog/backlog.css'
import { Attachments } from './Attachments'
import { ChildItems } from './ChildItems'
import { DescriptionSection } from './DescriptionSection'
import { TaskSidebar } from './TaskSidebar'
import './task-detail.css'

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
// The address is the task key (/task/BHA-12), with ?project= when the link knows it: two projects can share a key
// prefix, so without it every project with that prefix is loaded and searched. The task's fields come from the
// project's loaded tasks (shared with the Board and Backlog); description, comments and history come from
// GET flowtick/tasks/{id}. Edits save through the shared store (one call per field, PUT .../tasks/{id} for text).
export default function TaskDetailPage() {
  const { taskId: key = '' } = useParams()
  const [params] = useSearchParams()
  const hint = Number(params.get('project')) || 0
  const { projects, projectsStatus, reloadProjects } = useShell()
  const { tasks, load, reload, statusOf, errorOf } = useProjectData()

  const prefix = key.replace(/-\d+$/, '').toUpperCase()
  const candidates = useMemo(
    () => (hint ? projects.filter((p) => p.id === hint) : projects.filter((p) => (p.key ?? '').toUpperCase() === prefix)),
    [projects, hint, prefix],
  )
  useEffect(() => {
    candidates.forEach((p) => load(p.id))
  }, [candidates, load])

  const upperKey = key.toUpperCase()
  const task = tasks.find((t) => t.key.toUpperCase() === upperKey && candidates.some((p) => p.id === t.projectId))
  const project = task && projects.find((p) => p.id === task.projectId)

  // The key restarts the page state (title, editors) when another task opens.
  if (task && project) return <TaskDetailView key={task.id} task={task} project={project} />
  if (projectsStatus === 'loading' || candidates.some((p) => statusOf(p.id) === 'idle' || statusOf(p.id) === 'loading')) return <LoadingPanel label="Loading task…" />
  if (projectsStatus === 'error') return <ErrorPanel error={new Error('Could not load your projects.')} onRetry={reloadProjects} />
  const failed = candidates.find((p) => statusOf(p.id) === 'error')
  if (failed) return <ErrorPanel error={errorOf(failed.id)} onRetry={() => reload(failed.id)} />
  return <NotFound text={`There is no task "${key}", or you are not a member of its project.`} />
}

function TaskDetailView({ task, project }: { task: BoardTask; project: Project }) {
  const { user } = useShell()
  const { tasks, updateTask, sprintsOf } = useProjectData()
  const queryClient = useQueryClient()
  const detail = useTaskDetail(task.id)
  const members = useMemberOptions(project.id)
  const [toast, setToast] = useState<string | null>(null)
  const [title, setTitle] = useState(task.title)

  const sprint = sprintsOf(project.id).find((s) => s.id === task.sprintId)
  const locked = sprint?.status === 'Completed'
  const type = taskTypes.find((t) => t.id === task.typeId) ?? taskTypes[0]
  const isSub = task.typeId === TYPE_SUBTASK
  const isEpic = task.typeId === TYPE_EPIC
  const parentTask = task.parent?.id ? tasks.find((t) => t.id === task.parent?.id) : undefined
  // Stories, tasks and bugs pick their epic; a task under a story (or a sub-task) shows its parent as a link.
  const showEpicPicker = !isSub && !isEpic && (!task.parent || parentTask?.typeId === TYPE_EPIC)

  const patch = (p: Partial<BoardTask>) => updateTask(task.id, p)

  function saveDescription(html: string) {
    // Shown at once; the store saves it and then reloads the task.
    queryClient.setQueryData<TaskDetail>(queryKeys.task(task.id), (d) => (d ? { ...d, description: html } : d))
    patch({ description: html })
    setToast('Description saved')
  }

  async function uploadImage(file: File) {
    const url = await uploadAttachment(task.id, file)
    void queryClient.invalidateQueries({ queryKey: queryKeys.attachments(task.id) })
    return url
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
      await navigator.clipboard.writeText(window.location.origin + paths.task(task.key, project.id))
      setToast('Link copied')
    } catch {
      // Clipboard can be blocked; nothing to do.
    }
  }

  const epics = tasks.filter((t) => t.projectId === project.id && t.typeId === TYPE_EPIC && t.id !== task.id)
  const epicOptions = [
    { value: '', label: 'No epic', icon: 'bi-dash-circle' },
    ...epics.map((e) => ({ value: String(e.id), label: `${e.key} · ${e.title}`, icon: 'bi-lightning', iconColor: '#8b5cf6' })),
  ]
  // Where the task shows: a sprint task on the Scrum board, otherwise the Kanban board, else the Backlog.
  const scrumBoard = project.boards.find((b) => b.type === 'scrum')
  const otherBoard = project.boards.find((b) => b.type !== 'scrum')
  const inBacklog = !!scrumBoard && task.sprintId === null && !otherBoard
  const board = task.sprintId !== null && scrumBoard ? scrumBoard : (otherBoard ?? scrumBoard)
  const whereTo = inBacklog ? paths.backlog(project.id) : board ? paths.board(project.id, board.id) : null
  const description = detail.data ? detail.data.description : task.description

  return (
    <div className="td">
      <div className="td-top">
        <div className="td-top__left">
          {!showEpicPicker && task.parent && (
            <>
              <Link to={paths.task(task.parent.key, project.id)} className="td-crumb" title={task.parent.title}>
                <i className="bi bi-arrow-up-left" aria-hidden="true" /> {task.parent.key}
              </Link>
              <i className="bi bi-slash-lg td-top__slash" aria-hidden="true" />
            </>
          )}
          {showEpicPicker && (
            <>
              <SearchSelect
                className="td-epic"
                options={epicOptions}
                value={task.parent?.id ? String(task.parent.id) : ''}
                onChange={(v) => {
                  const epic = epics.find((e) => String(e.id) === v)
                  patch({ parent: epic ? { id: epic.id, key: epic.key, title: epic.title } : undefined })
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
          {/* The gateway has no call to change a task's type, so it is shown, not edited. */}
          <span className="td-type-static">
            <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" /> {type.name}
          </span>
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

          {detail.isPending && detail.fetchStatus !== 'idle' ? (
            <section className="td-sec" aria-busy="true">
              <p className="td-empty">Loading description…</p>
            </section>
          ) : (
            <DescriptionSection html={description} locked={locked} onSave={saveDescription} onUploadImage={uploadImage} />
          )}

          <Attachments taskId={task.id} disabled={locked} onNotice={setToast} />

          {!isSub && <ChildItems task={task} project={project} members={members} statuses={boardStatuses} currentUserId={user.id} locked={locked} onNotice={setToast} />}

          <section className="td-sec" aria-labelledby="td-link-title">
            <div className="td-sec__head">
              <h3 className="td-sec__title" id="td-link-title">
                Linked work items
              </h3>
            </div>
            <button type="button" className="td-soon" disabled title="Linking work items is not available yet">
              <i className="bi bi-link-45deg" aria-hidden="true" /> Add linked work item <span className="ft-soon">Soon</span>
            </button>
          </section>

          <ActivityFeed taskId={task.id} members={members} currentUserId={user.id} locked={locked} composer="rich" idPrefix="td-act" onUploadImage={uploadImage} />
        </div>

        <TaskSidebar task={task} members={members} statuses={boardStatuses} sprint={sprint} parentTask={parentTask} locked={locked} onPatch={patch} />
      </div>

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
