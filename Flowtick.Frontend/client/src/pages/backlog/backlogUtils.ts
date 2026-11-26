import type { BoardTask, Priority, Sprint } from '../../types/board'
import { DONE_STATUS_ID } from '../board/boardData'

const DAY = 86400000

export const parseDate = (iso: string) => new Date(`${iso}T00:00:00`)

export function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY)
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

/** "Nov 30" */
export function formatDate(iso: string): string {
  return shortDate.format(parseDate(iso))
}

/** "Nov 16 – Nov 30" */
export function formatRange(startISO: string, endISO: string): string {
  return `${shortDate.format(parseDate(startISO))} – ${shortDate.format(parseDate(endISO))}`
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

export interface SprintMetrics {
  total: number
  done: number
  percent: number
  /** Length of the sprint in days (end minus start). */
  durationDays: number
  daysLeft: number
  startsIn: number
  /** Tasks per assignee, most first. */
  workload: Array<{ memberId: number; count: number }>
}

export function sprintMetrics(sprint: Sprint, tasks: BoardTask[], today: Date): SprintMetrics {
  const total = tasks.length
  const done = tasks.filter((t) => t.statusId === DONE_STATUS_ID).length
  const counts = new Map<number, number>()
  for (const t of tasks) if (t.assigneeId !== null) counts.set(t.assigneeId, (counts.get(t.assigneeId) ?? 0) + 1)
  return {
    total,
    done,
    percent: total === 0 ? 0 : Math.round((done * 100) / total),
    durationDays: Math.max(0, daysBetween(parseDate(sprint.startDate), parseDate(sprint.endDate))),
    daysLeft: Math.max(0, daysBetween(today, parseDate(sprint.endDate))),
    startsIn: Math.max(0, daysBetween(today, parseDate(sprint.startDate))),
    workload: [...counts].map(([memberId, count]) => ({ memberId, count })).sort((a, b) => b.count - a.count),
  }
}

const priorityRank: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 }

export type BacklogSort = 'default' | 'priority' | 'key' | 'title'

export function sortTasks(tasks: BoardTask[], sort: BacklogSort): BoardTask[] {
  if (sort === 'default') return tasks
  const copy = [...tasks]
  if (sort === 'priority') copy.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority] || a.key.localeCompare(b.key, undefined, { numeric: true }))
  else if (sort === 'key') copy.sort((a, b) => a.key.localeCompare(b.key, undefined, { numeric: true }))
  else copy.sort((a, b) => a.title.localeCompare(b.title))
  return copy
}
