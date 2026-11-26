import { daysFromTo, effectiveDue } from '../../lib/taskDates'
import type { BoardTask, Priority, Sprint } from '../../types/board'
import type { Project } from '../../types/project'
import { boardStatuses, DONE_STATUS_ID, priorities } from '../board/boardData'
import type { GroupBy } from './useMyTasksFilters'

export type Scope = 'assigned' | 'reviewing' | 'reported' | 'involved'
/** A summary tile can narrow the list further. */
export type Focus = 'review' | 'overdue' | 'week' | null

export const scopeTabs: ReadonlyArray<{ id: Scope; label: string }> = [
  { id: 'assigned', label: 'Assigned to me' },
  { id: 'reviewing', label: 'Reviewing' },
  { id: 'reported', label: 'Reported by me' },
  { id: 'involved', label: 'Involving me' },
]

export const REVIEW_STATUS_ID = 3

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
  due: { date: string; fromSprint: boolean } | null
}

export function toEntry(task: BoardTask, projects: Project[], sprintsOf: (projectId: number) => Sprint[]): Entry | null {
  const project = projects.find((p) => p.boards.some((b) => b.id === task.boardId))
  if (!project) return null
  const sprint = sprintsOf(project.id).find((s) => s.id === task.sprintId)
  return { task, project, sprint, due: effectiveDue(task, sprint) }
}

const priorityRank: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 }

/** Soonest due first (no date last), then the most urgent priority, then the key. */
export function compareEntries(a: Entry, b: Entry): number {
  if (a.due && b.due && a.due.date !== b.due.date) return a.due.date < b.due.date ? -1 : 1
  if (!!a.due !== !!b.due) return a.due ? -1 : 1
  if (a.task.priority !== b.task.priority) return priorityRank[a.task.priority] - priorityRank[b.task.priority]
  return a.task.key.localeCompare(b.task.key, undefined, { numeric: true })
}

export interface Group {
  id: string
  label: string
  /** Colour dot or tone for the header. */
  dot?: string
  tone?: 'alert'
  entries: Entry[]
}

const DUE_BUCKETS = [
  { id: 'overdue', label: 'Overdue', tone: 'alert' as const },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'later', label: 'Later' },
  { id: 'none', label: 'No due date' },
]

function dueBucket(e: Entry, todayIso: string): string {
  if (!e.due) return 'none'
  const diff = daysFromTo(todayIso, e.due.date)
  if (diff < 0) return e.task.statusId === DONE_STATUS_ID ? 'later' : 'overdue'
  if (diff === 0) return 'today'
  return diff <= 7 ? 'week' : 'later'
}

export function groupEntries(entries: Entry[], by: GroupBy, projects: Project[], todayIso: string): Group[] {
  const sorted = [...entries].sort(compareEntries)
  const buckets = new Map<string, Entry[]>()
  const keyOf = (e: Entry): string => {
    switch (by) {
      case 'project':
        return String(e.project.id)
      case 'status':
        return String(e.task.statusId)
      case 'priority':
        return e.task.priority
      case 'due':
        return dueBucket(e, todayIso)
    }
  }
  for (const e of sorted) {
    const k = keyOf(e)
    buckets.set(k, [...(buckets.get(k) ?? []), e])
  }

  let order: Group[]
  switch (by) {
    case 'project':
      order = projects.map((p) => ({ id: String(p.id), label: `${p.name} (${p.key})`, dot: p.color, entries: [] }))
      break
    case 'status':
      order = boardStatuses.map((s) => ({ id: String(s.id), label: s.name, dot: s.color, entries: [] }))
      break
    case 'priority':
      order = priorities.map((p) => ({ id: p, label: `${p} priority`, entries: [] }))
      break
    case 'due':
      order = DUE_BUCKETS.map((b) => ({ ...b, entries: [] }))
      break
  }
  return order.map((g) => ({ ...g, entries: buckets.get(g.id) ?? [] })).filter((g) => g.entries.length > 0)
}
