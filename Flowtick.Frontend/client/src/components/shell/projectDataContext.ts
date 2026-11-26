import { createContext, useContext } from 'react'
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

export interface ProjectDataValue {
  /** Every task of every project (the Board and the Backlog both read this). */
  tasks: BoardTask[]
  sprintsOf: (projectId: number) => Sprint[]
  updateTask: (key: string, patch: Partial<BoardTask>) => void
  addTask: (task: BoardTask) => void
  /** Moves a task into a sprint, or back to the backlog (null). */
  moveTaskToSprint: (key: string, sprintId: number | null) => void
  addSprint: (projectId: number, input: NewSprintInput) => Sprint
  setSprintStatus: (projectId: number, sprintId: number, status: SprintState) => void
}

export const ProjectDataContext = createContext<ProjectDataValue | null>(null)

// One place for the tasks and sprints, so a change on the Board shows on the Backlog and the other
// way round. Today this is sample data held in memory (it resets on reload).
// TODO (Step 4): replace the in-memory state with API calls; the components using this hook stay the same.
export function useProjectData(): ProjectDataValue {
  const value = useContext(ProjectDataContext)
  if (!value) throw new Error('useProjectData must be used inside <ProjectDataProvider>')
  return value
}
