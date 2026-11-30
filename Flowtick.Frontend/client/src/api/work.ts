import { toPriority, TYPE_SUBTASK } from '../lib/taskMeta'
import type { BoardTask, Sprint, SprintState, SubTask } from '../types/board'
import { apiGet, apiPost, apiPut } from './http'

// Tasks and sprints of one project (Board, Backlog, task panel). See client/docs/api-catalogue.md.
// Reads checked live 2026-11-27; writes follow the legacy code (not tested live: they change data).

interface Person {
  id?: number | null
  name?: string | null
  colorCode?: string | null
}
interface RawListTask {
  id: number
  code: string
  title: string
  status?: { id: number; name?: string } | null
  type?: { id: number } | null
  assignee?: Person | null
  reviewer?: Person | null
  reporter?: Person | null
  parent?: { id: number; code?: string; title?: string } | null
  child?: RawListTask[] | null
  priority?: string | null
  labels?: string[] | null
}
interface RawSprint {
  id: number
  name: string
  description?: string | null
  startDate?: string | null
  endDate?: string | null
  status?: { id: number; description?: string } | null
}
/** GET project/{id}/backlog, as returned. Only the fields this client reads are typed. */
export interface RawBacklog {
  sprints?: Array<RawSprint & { taskStatusCount?: { all?: number; done?: number } | null; tasks?: Array<{ id: number }> | null }> | null
  backlog?: Array<{ id: number }> | null
}

/**
 * The single caller of GET project/{id}/backlog. The Dashboard (sprint progress) and the Board (which sprint each
 * task is in) share its result through one cache entry (backlogQuery in hooks/queries.ts), so it is fetched once.
 */
export async function getBacklog(projectId: number): Promise<RawBacklog> {
  const res = await apiGet<RawBacklog | null>(`flowtick/project/${projectId}/backlog`)
  return res ?? {}
}

/** Task id -> sprint id, from which sprint list each task is in. Tasks in the backlog list have no sprint. */
function sprintOfTasks(backlog: RawBacklog): Map<number, number> {
  const sprintOf = new Map<number, number>()
  for (const s of backlog.sprints ?? []) for (const t of s.tasks ?? []) sprintOf.set(t.id, s.id)
  return sprintOf
}

const SPRINT_STATES: SprintState[] = ['Active', 'Planned', 'Completed']
function toSprintState(s: RawSprint['status']): SprintState {
  const d = (s?.description ?? '').trim().toLowerCase()
  return SPRINT_STATES.find((x) => x.toLowerCase() === d) ?? (s?.id === 1 ? 'Active' : s?.id === 3 ? 'Completed' : 'Planned')
}

export function toSprint(s: RawSprint): Sprint {
  return {
    id: s.id,
    name: s.name,
    status: toSprintState(s.status),
    startDate: (s.startDate ?? '').slice(0, 10),
    endDate: (s.endDate ?? '').slice(0, 10),
    goal: '',
    capacity: null,
    leadId: null,
    description: s.description ?? '',
  }
}

/** "WS-1 Blogs Implementation" -> { code: "WS-1", title: "Blogs Implementation" } (the parent ref has no code field). */
function splitCodeTitle(text: string): { code: string; title: string } {
  const m = /^([A-Za-z0-9]+-\d+(?:\.\d+)?)\s+(.*)$/.exec(text.trim())
  return m ? { code: m[1], title: m[2] } : { code: '', title: text.trim() }
}

function toSubTask(c: RawListTask): SubTask {
  return { id: c.id, key: c.code, title: c.title, statusId: c.status?.id ?? 1, assigneeId: c.assignee?.id ?? null }
}

export interface ProjectWork {
  tasks: BoardTask[]
  sprints: Sprint[]
  /** Colours the gateway sends per person (used where the members list has none). */
  people: Map<number, { name: string; colorCode: string }>
}

/**
 * Loads a project's tasks (GET project/{id}/sprint/0/tasks/kanban: every task with status, type, people, parent and
 * children) and, for projects with a Scrum board, its sprints (GET project/{id}/sprints) and which sprint each task
 * is in (GET project/{id}/backlog, through `loadBacklog` so a cached copy is reused). Sub-tasks are kept as tasks
 * too, so the task page can open them.
 */
export async function getProjectWork(projectId: number, hasScrum: boolean, loadBacklog: () => Promise<RawBacklog>): Promise<ProjectWork> {
  const [list, sprints, backlog] = await Promise.all([
    apiGet<RawListTask[]>(`flowtick/project/${projectId}/sprint/0/tasks/kanban`),
    hasScrum ? apiGet<RawSprint[]>(`flowtick/project/${projectId}/sprints`) : Promise.resolve([] as RawSprint[]),
    hasScrum ? loadBacklog() : Promise.resolve({} as RawBacklog),
  ])

  const sprintOf = sprintOfTasks(backlog)

  const raw = Array.isArray(list) ? list : []
  const codeById = new Map(raw.map((t) => [t.id, t.code]))
  const people = new Map<number, { name: string; colorCode: string }>()
  const note = (p?: Person | null) => {
    if (p?.id && !people.has(p.id)) people.set(p.id, { name: (p.name ?? '').trim(), colorCode: p.colorCode ?? '' })
  }

  const tasks: BoardTask[] = raw.map((t) => {
    note(t.assignee)
    note(t.reviewer)
    note(t.reporter)
    const parentRef = t.parent ? splitCodeTitle(t.parent.title ?? '') : null
    return {
      id: t.id,
      projectId,
      key: t.code,
      title: t.title,
      typeId: t.type?.id ?? 3,
      priority: toPriority(t.priority),
      statusId: t.status?.id ?? 1,
      sprintId: sprintOf.get(t.id) ?? null,
      assigneeId: t.assignee?.id ?? null,
      reviewerId: t.reviewer?.id ?? null,
      reporterId: t.reporter?.id ?? 0,
      labels: Array.isArray(t.labels) ? t.labels : [],
      parent: t.parent ? { id: t.parent.id, key: t.parent.code ?? codeById.get(t.parent.id) ?? parentRef?.code ?? '', title: parentRef?.title ?? '' } : undefined,
      subtasks: (t.child ?? []).filter((c) => c.type?.id === TYPE_SUBTASK).map(toSubTask),
      childCount: (t.child ?? []).length,
      description: '',
    }
  })

  return { tasks, sprints: (Array.isArray(sprints) ? sprints : []).map(toSprint), people }
}

export interface SprintSummary {
  id: number
  name: string
  status: SprintState
  startDate: string
  endDate: string
  /** Task counts from the backlog endpoint (taskStatusCount). */
  total: number
  done: number
}

/** A project's sprints with their task counts (backlog sprints[].taskStatusCount { all, done }). */
export function toSprintSummaries(backlog: RawBacklog): SprintSummary[] {
  return (backlog.sprints ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    status: toSprintState(s.status),
    startDate: (s.startDate ?? '').slice(0, 10),
    endDate: (s.endDate ?? '').slice(0, 10),
    total: s.taskStatusCount?.all ?? 0,
    done: s.taskStatusCount?.done ?? 0,
  }))
}

// ---------- task writes (all answer 204 unless noted) ----------
export const setTaskStatus = (taskId: number, statusId: number) => apiPut<void>(`flowtick/tasks/${taskId}/status`, { statusId })
export const setTaskAssignee = (taskId: number, assigneeId: number | null) => apiPut<void>(`flowtick/tasks/${taskId}/assignee`, { assigneeId })
export const setTaskReviewer = (taskId: number, reviewerId: number | null) => apiPut<void>(`flowtick/tasks/${taskId}/reviewer`, { reviewerId })
export const setTaskReporter = (taskId: number, reporterId: number | null) => apiPut<void>(`flowtick/tasks/${taskId}/reporter`, { reporterId })
export const setTaskParent = (taskId: number, parentId: number | null) => apiPut<void>(`flowtick/tasks/${taskId}/parent`, { parentId })
export const moveTaskToSprintApi = (taskId: number, sprintId: number) => apiPut<void>(`flowtick/tasks/${taskId}/sprint/${sprintId}`, {})
export const moveTaskToBacklogApi = (taskId: number) => apiPut<void>(`flowtick/tasks/${taskId}/move-to-backlog`, {})

/** Full save (title and description): PUT project/{pid}/tasks/{id}. Legacy always sends parentId null. */
export function saveTask(
  projectId: number,
  t: { id: number; title: string; description: string; assigneeId: number | null; statusId: number; reviewerId: number | null; reporterId: number | null },
) {
  return apiPut<void>(`flowtick/project/${projectId}/tasks/${t.id}`, {
    title: t.title,
    description: t.description,
    assigneeId: t.assigneeId,
    statusId: t.statusId,
    reviewerId: t.reviewerId,
    reporterId: t.reporterId,
    parentId: null,
  })
}

export interface NewTaskInput {
  title: string
  description?: string
  typeId: number
  statusId: number
  assigneeId: number | null
  reviewerId: number | null
  reporterId: number | null
  parentId: number | null
  sprintId: number | null
}

/** POST project/{id}/tasks -> 201. The response body is not used (the project is reloaded). */
export function createTask(projectId: number, input: NewTaskInput) {
  return apiPost<unknown>(`flowtick/project/${projectId}/tasks`, { description: '', ...input })
}

// ---------- sprints ----------
export const startSprint = (sprintId: number) => apiPut<void>(`flowtick/sprints/${sprintId}/active`, {})
export const completeSprint = (sprintId: number) => apiPut<void>(`flowtick/sprints/${sprintId}/complete`, {})

export interface NewSprintBody {
  name: string
  statusId: number
  startDate: string
  endDate: string
  sprintGoal: string
  storyPoint: number | null
  sprintLeadId: number | null
  description: string
}
/** POST project/{id}/sprints -> 201 (statusId: 1 Active, 2 Planned, 3 Completed). */
export const createSprint = (projectId: number, body: NewSprintBody) => apiPost<unknown>(`flowtick/project/${projectId}/sprints`, body)
