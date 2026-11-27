import type { BoardStatus, Priority, TaskType } from '../types/board'

// Task types, statuses and priorities. The ids match the gateway's fixed lists (checked live 2026-11-27):
//   GET flowtick/task/types     1 Epic, 2 Story, 3 Task, 4 Sub-task, 5 Bug
//   GET flowtick/task/statuses  1 ToDo, 2 In Progress, 3 Review, 4 Done
// They are kept here (not fetched) because the screens need them synchronously and the lists never change;
// recorded under "Fixed values" on /dev/pages. Icons and colours follow the legacy app.

export const TYPE_EPIC = 1
export const TYPE_STORY = 2
export const TYPE_TASK = 3
export const TYPE_SUBTASK = 4
export const TYPE_BUG = 5

export const taskTypes: TaskType[] = [
  { id: TYPE_TASK, name: 'Task', icon: 'bi-check-square', color: '#2563eb' },
  { id: TYPE_BUG, name: 'Bug', icon: 'bi-bug', color: '#dc2626' },
  { id: TYPE_STORY, name: 'Story', icon: 'bi-check2-square', color: '#3b82f6' },
  { id: TYPE_EPIC, name: 'Epic', icon: 'bi-lightning', color: '#8b5cf6' },
  { id: TYPE_SUBTASK, name: 'Sub-task', icon: 'bi-bezier2', color: '#3b82f6' },
]

/** Types a user can create from the board or backlog (sub-tasks are created from inside a task). */
export const creatableTypes = taskTypes.filter((t) => t.id !== TYPE_SUBTASK)

export const typeById = (id: number) => taskTypes.find((t) => t.id === id) ?? taskTypes[0]

export const TODO_STATUS_ID = 1
export const IN_PROGRESS_STATUS_ID = 2
export const REVIEW_STATUS_ID = 3
/** The status that counts a task (or sub-task) as finished. */
export const DONE_STATUS_ID = 4

export const boardStatuses: BoardStatus[] = [
  { id: TODO_STATUS_ID, name: 'To Do', color: '#6366f1' },
  { id: IN_PROGRESS_STATUS_ID, name: 'In Progress', color: '#f59e0b' },
  { id: REVIEW_STATUS_ID, name: 'Review', color: '#0ea5e9' },
  { id: DONE_STATUS_ID, name: 'Done', color: '#10b981' },
]

/** Status id from the gateway's status name ("ToDo", "In Progress", "Review", "Done"), as some lists send a string. */
export function statusIdFromName(name: string | null | undefined): number {
  const n = (name ?? '').replace(/\s+/g, '').toLowerCase()
  if (n === 'todo') return TODO_STATUS_ID
  if (n === 'inprogress') return IN_PROGRESS_STATUS_ID
  if (n === 'review') return REVIEW_STATUS_ID
  return n === 'done' ? DONE_STATUS_ID : TODO_STATUS_ID
}

// Priority is not stored by the gateway (legacy shows "Medium" everywhere); board tasks may carry a lowercase
// `priority`. The app shows it and keeps it on screen only.
export const priorities: Priority[] = ['High', 'Medium', 'Low']
export const priorityColors: Record<Priority, string> = { High: '#dc2626', Medium: '#d97706', Low: '#64748b' }

export function toPriority(value: unknown): Priority {
  const v = typeof value === 'string' ? value.toLowerCase() : ''
  return v === 'high' ? 'High' : v === 'low' ? 'Low' : 'Medium'
}
