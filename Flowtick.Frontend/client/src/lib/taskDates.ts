import type { BoardTask, Sprint } from '../types/board'

/** The status that counts a task as finished (same as DONE_STATUS_ID in lib/taskMeta). */
const DONE = 4

const pad = (v: number) => String(v).padStart(2, '0')
export const toIsoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** When a task is needed by: its own due date, otherwise the end of its sprint, otherwise nothing. */
export function effectiveDue(task: Pick<BoardTask, 'dueDate' | 'sprintId'>, sprint?: Pick<Sprint, 'endDate'>): { date: string; fromSprint: boolean } | null {
  if (task.dueDate) return { date: task.dueDate, fromSprint: false }
  if (sprint) return { date: sprint.endDate, fromSprint: true }
  return null
}

/** Past its date and not finished. */
export function isOverdue(due: { date: string } | null, statusId: number, todayIso: string): boolean {
  return due !== null && statusId !== DONE && due.date < todayIso
}

/** Hours as "4.5 h" / "4 h". */
export function formatHours(h: number): string {
  return `${Number.isInteger(h) ? h : h.toFixed(1)} h`
}

const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const longDate = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
export const formatShortDate = (iso: string) => shortDate.format(parseIso(iso))
export const formatLongDate = (iso: string) => longDate.format(parseIso(iso))

/** "Today", "Tomorrow", "Yesterday", "in 3 days", "5 days ago". */
export function relativeDays(iso: string, todayIso: string): string {
  const diff = Math.round((parseIso(iso).getTime() - parseIso(todayIso).getTime()) / 86_400_000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return diff > 0 ? `in ${diff} days` : `${-diff} days ago`
}

/** Today as yyyy-mm-dd. */
export const todayIso = (): string => toIsoDate(new Date())

/** Whole days from one ISO date to another (negative when the second is earlier). */
export function daysFromTo(fromIso: string, toIso: string): number {
  return Math.round((parseIso(toIso).getTime() - parseIso(fromIso).getTime()) / 86_400_000)
}
