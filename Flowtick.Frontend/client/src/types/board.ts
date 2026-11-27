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
  /** Numeric task id on the gateway. */
  id?: number
  key: string
  title: string
  statusId: number
  /** Sample sub-tasks have neither; the page then shows the parent task's values. */
  priority?: Priority
  assigneeId?: number | null
  description?: string
}

export interface BoardTask {
  /** Numeric task id on the gateway (every API call uses it). */
  id: number
  /** The project the task belongs to (tasks belong to projects, not to boards). */
  projectId: number
  /** Task key such as ERP-31; also used as the id in URLs. */
  key: string
  title: string
  /** Gateway task type id (lib/taskMeta: 1 Epic, 2 Story, 3 Task, 4 Sub-task, 5 Bug). */
  typeId: number
  /** Not stored by the gateway; shown and kept on screen only (legacy showed "Medium"). */
  priority: Priority
  statusId: number
  /** Scrum tasks belong to a sprint (null = backlog); kanban tasks have no sprint. */
  sprintId: number | null
  /** User ids (project members). */
  assigneeId: number | null
  reviewerId: number | null
  reporterId: number
  labels: string[]
  /** The parent (an epic, or the task a sub-task belongs to). */
  parent?: { id?: number; key: string; title: string }
  subtasks: SubTask[]
  /** All children (stories of an epic, sub-tasks of a task); from the list, before the task itself is loaded. */
  childCount?: number
  /** HTML. Empty until the task itself is loaded (GET flowtick/tasks/{id}); the lists do not carry it. */
  description: string
  /** ISO date (yyyy-mm-dd). Optional: Scrum tasks normally use the sprint end date instead. */
  dueDate?: string | null
  /** Planned effort in hours (optional). */
  estimateHours?: number | null
  /** Hours logged so far; the sum of the task's work log. */
  spentHours?: number
}
