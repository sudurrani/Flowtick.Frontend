export type Priority = 'High' | 'Medium' | 'Low'

export type TaskTypeName = 'Task' | 'Bug' | 'Story' | 'Epic' | 'Sub-task'

export interface TaskType {
  id: number
  name: TaskTypeName
  icon: string
  color: string
}

/** A column on the board. Columns are the task statuses (`flowtick/task/statuses`). */
export interface BoardStatus {
  id: number
  name: string
  /** Colour of the status dot. */
  color: string
}

export type SprintState = 'Active' | 'Planned' | 'Completed'

export interface Sprint {
  id: number
  name: string
  status: SprintState
  /** ISO dates (yyyy-mm-dd). */
  startDate: string
  endDate: string
  goal: string
  /** Planned story points. */
  capacity: number | null
  leadId: number | null
  description: string
}

export interface SubTask {
  key: string
  title: string
  statusId: number
  /** Sample sub-tasks have neither; the page then shows the parent task's values. */
  priority?: Priority
  assigneeId?: number | null
  description?: string
}

export interface BoardTask {
  /** Task key such as ERP-31; also used as the id in URLs. */
  key: string
  title: string
  typeId: number
  priority: Priority
  statusId: number
  /** Scrum tasks belong to a sprint (null = backlog); kanban tasks have no sprint. */
  sprintId: number | null
  boardId: number
  /** Member ids (see `getMockMembers`). */
  assigneeId: number | null
  reviewerId: number | null
  reporterId: number
  labels: string[]
  /** The epic this task belongs to. */
  parent?: { key: string; title: string }
  subtasks: SubTask[]
  description: string
  /** ISO date (yyyy-mm-dd). Optional: Scrum tasks normally use the sprint end date instead. */
  dueDate?: string | null
  /** Planned effort in hours (optional). */
  estimateHours?: number | null
  /** Hours logged so far; the sum of the task's work log. */
  spentHours?: number
}

/** `age` is minutes since it happened, so the activity feed can be put in order. */
export interface TaskComment {
  id: number
  authorId: number
  /** HTML from the editor, or plain text (sample data). */
  text: string
  time: string
  age: number
}

export interface TaskHistoryEntry {
  id: number
  authorId: number
  text: string
  time: string
  age: number
  /** Field changes shown as "Status: To Do -> In Progress". */
  changes?: Array<{ field: string; from: string; to: string }>
}

export interface WorkLogEntry {
  id: number
  authorId: number
  hours: number
  note: string
  time: string
  age: number
}
