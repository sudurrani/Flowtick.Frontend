import { createContext, useContext, useEffect } from 'react'
import type { NewTaskInput } from '../../api/work'
import type { BoardTask, Sprint, SprintState } from '../../types/board'

export interface NewSprintInput {
  name: string
  status: SprintState
  startDate: string
  endDate: string
  goal: string
  capacity: number | null
  leadId: number | null
  description: string
}

export type WorkStatus = 'idle' | 'loading' | 'error' | 'ready'

export interface ProjectDataValue {
  /** Every task of every project loaded so far (the Board, Backlog and task pages read this). */
  tasks: BoardTask[]
  /** Starts loading a project's tasks and sprints (once; useProjectWork calls it). */
  load: (projectId: number) => void
  /** Loads a project again (after creating tasks or sprints). */
  reload: (projectId: number) => void
  statusOf: (projectId: number) => WorkStatus
  errorOf: (projectId: number) => unknown
  sprintsOf: (projectId: number) => Sprint[]
  /**
   * Changes a task on screen at once and saves it; on failure the change is undone and an error shown.
   * Tasks are found by their numeric id: keys are not unique across projects (two projects can share a prefix).
   */
  updateTask: (taskId: number, patch: Partial<BoardTask>) => void
  /** Creates a task (POST), then reloads the project. Resolves to false if it failed (an error is shown). */
  addTask: (projectId: number, input: NewTaskInput) => Promise<boolean>
  /** Moves a task into a sprint, or back to the backlog (null). */
  moveTaskToSprint: (taskId: number, sprintId: number | null) => void
  addSprint: (projectId: number, input: NewSprintInput) => Promise<boolean>
  setSprintStatus: (projectId: number, sprintId: number, status: SprintState) => void
}

export const ProjectDataContext = createContext<ProjectDataValue | null>(null)

// One place for the tasks and sprints, so a change on the Board shows on the Backlog and the other way round.
// Backed by the gateway (api/work.ts) through TanStack Query, one query per project.
export function useProjectData(): ProjectDataValue {
  const value = useContext(ProjectDataContext)
  if (!value) throw new Error('useProjectData must be used inside <ProjectDataProvider>')
  return value
}

/** Loads a project's work (once) and tells the page how it is going. */
export function useProjectWork(projectId: number | null | undefined) {
  const data = useProjectData()
  const { load } = data
  useEffect(() => {
    if (projectId && projectId > 0) load(projectId)
  }, [projectId, load])
  const id = projectId ?? 0
  return { status: id ? data.statusOf(id) : ('idle' as WorkStatus), error: id ? data.errorOf(id) : null, retry: () => id && data.reload(id) }
}
