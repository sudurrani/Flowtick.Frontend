import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { getAllTasks, sprintsByProject } from '../../pages/board/boardData'
import type { BoardTask, Sprint, SprintState } from '../../types/board'
import { ProjectDataContext, type NewSprintInput, type ProjectDataValue } from './projectDataContext'

// Sprint ids for sprints created on screen start high so they never clash with the sample ones.
let nextSprintId = 1000

export function ProjectDataProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<BoardTask[]>(getAllTasks)
  const [sprints, setSprints] = useState<Record<number, Sprint[]>>(() => structuredClone(sprintsByProject))

  const sprintsOf = useCallback((projectId: number) => sprints[projectId] ?? [], [sprints])

  const updateTask = useCallback((key: string, patch: Partial<BoardTask>) => {
    setTasks((prev) => prev.map((t) => (t.key === key ? { ...t, ...patch } : t)))
  }, [])

  const addTask = useCallback((task: BoardTask) => setTasks((prev) => [...prev, task]), [])

  const moveTaskToSprint = useCallback((key: string, sprintId: number | null) => {
    // TODO (Step 4): PUT flowtick/tasks/{id}/sprint/{sprintId} or PUT flowtick/tasks/{id}/move-to-backlog
    setTasks((prev) => prev.map((t) => (t.key === key ? { ...t, sprintId } : t)))
  }, [])

  const addSprint = useCallback((projectId: number, input: NewSprintInput): Sprint => {
    // TODO (Step 4): POST flowtick/project/{id}/sprints
    const sprint: Sprint = { id: nextSprintId++, ...input }
    setSprints((prev) => ({ ...prev, [projectId]: [...(prev[projectId] ?? []), sprint] }))
    return sprint
  }, [])

  const setSprintStatus = useCallback((projectId: number, sprintId: number, status: SprintState) => {
    // TODO (Step 4): PUT flowtick/sprints/{id}/active or PUT flowtick/sprints/{id}/complete
    setSprints((prev) => ({ ...prev, [projectId]: (prev[projectId] ?? []).map((s) => (s.id === sprintId ? { ...s, status } : s)) }))
  }, [])

  const value = useMemo<ProjectDataValue>(
    () => ({ tasks, sprintsOf, updateTask, addTask, moveTaskToSprint, addSprint, setSprintStatus }),
    [tasks, sprintsOf, updateTask, addTask, moveTaskToSprint, addSprint, setSprintStatus],
  )

  return <ProjectDataContext.Provider value={value}>{children}</ProjectDataContext.Provider>
}
