import type { MyTask } from '../../api/myTasks'
import type { BoardTask, Priority, Sprint } from '../../types/board'
import type { Project } from '../../types/project'
import { boardStatuses, priorities, REVIEW_STATUS_ID } from '../../lib/taskMeta'
import type { GroupBy } from './useMyTasksFilters'

export { REVIEW_STATUS_ID }

export type Scope = 'assigned' | 'reviewing' | 'reported' | 'involved'
/** A summary tile narrows the list to one status of my assigned work (null = all open). */
export type Focus = number | null

export const scopeTabs: ReadonlyArray<{ id: Scope; label: string }> = [
  { id: 'assigned', label: 'Assigned to me' },
  { id: 'reviewing', label: 'Reviewing' },
  { id: 'reported', label: 'Reported by me' },
  { id: 'involved', label: 'Involving me' },
]

export function inScope(task: BoardTask, scope: Scope, me: number): boolean {
  switch (scope) {
    case 'assigned':
      return task.assigneeId === me
    case 'reviewing':
      return task.reviewerId === me && task.statusId === REVIEW_STATUS_ID
    case 'reported':
      return task.reporterId === me
    case 'involved':
      return task.assigneeId === me || task.reporterId === me || (task.reviewerId === me && task.statusId === REVIEW_STATUS_ID)
  }
}

/** A task with the project and sprint it lives in, looked up once. */
export interface Entry {
  task: BoardTask
  project: Project
  sprint?: Sprint
}

/**
 * Builds a row from GET flowtick/tasks. When the task's project is loaded in the shared store, that copy is used
 * (it knows the sprint, priority and any change made on the Board); otherwise the list's own fields.
 */
export function toEntry(t: MyTask, stored: BoardTask | undefined, projects: Project[], sprintsOf: (projectId: number) => Sprint[]): Entry | null {
  const project = projects.find((p) => p.id === t.projectId)
  if (!project) return null
  const task: BoardTask = stored ?? {
    id: t.id,
    projectId: t.projectId,
    key: t.code,
    title: t.title,
    typeId: t.typeId,
    priority: 'Medium',
    statusId: t.statusId,
    sprintId: null,
    assigneeId: t.assigneeId,
    reviewerId: t.reviewerId,
    reporterId: t.reporterId ?? 0,
    labels: [],
    parent: t.epic ? { id: t.epic.id, key: '', title: t.epic.name } : undefined,
    subtasks: [],
    description: '',
  }
  // The list is the fresher source for the status (it is what My Tasks and the Dashboard change).
  const merged = stored ? { ...stored, statusId: t.statusId } : task
  const sprint = sprintsOf(project.id).find((s) => s.id === merged.sprintId)
  return { task: merged, project, sprint }
}

const priorityRank: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 }

/** Most urgent priority first, then the key in number order. */
export function compareEntries(a: Entry, b: Entry): number {
  if (a.task.priority !== b.task.priority) return priorityRank[a.task.priority] - priorityRank[b.task.priority]
  return a.task.key.localeCompare(b.task.key, undefined, { numeric: true })
}

export interface Group {
  id: string
  label: string
  /** Colour dot for the header. */
  dot?: string
  tone?: 'alert'
  entries: Entry[]
}

export function groupEntries(entries: Entry[], by: GroupBy, projects: Project[]): Group[] {
  const sorted = [...entries].sort(compareEntries)
  const buckets = new Map<string, Entry[]>()
  const keyOf = (e: Entry): string => (by === 'project' ? String(e.project.id) : by === 'status' ? String(e.task.statusId) : e.task.priority)
  for (const e of sorted) {
    const k = keyOf(e)
    buckets.set(k, [...(buckets.get(k) ?? []), e])
  }

  let order: Group[]
  if (by === 'project') order = projects.map((p) => ({ id: String(p.id), label: p.key ? `${p.name} (${p.key})` : p.name, dot: p.color, entries: [] }))
  else if (by === 'status') order = boardStatuses.map((s) => ({ id: String(s.id), label: s.name, dot: s.color, entries: [] }))
  else order = priorities.map((p) => ({ id: p, label: `${p} priority`, entries: [] }))
  return order.map((g) => ({ ...g, entries: buckets.get(g.id) ?? [] })).filter((g) => g.entries.length > 0)
}
