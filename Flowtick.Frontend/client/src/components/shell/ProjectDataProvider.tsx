import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useQueries, useQueryClient } from '@tanstack/react-query'
import { getTaskDetail } from '../../api/taskDetail'
import {
  completeSprint,
  createSprint,
  createTask,
  getProjectWork,
  moveTaskToBacklogApi,
  moveTaskToSprintApi,
  saveTask,
  setTaskAssignee,
  setTaskParent,
  setTaskReporter,
  setTaskReviewer,
  setTaskStatus,
  startSprint,
  type ProjectWork,
} from '../../api/work'
import { backlogQuery, queryKeys } from '../../hooks/queries'
import { parseApiError } from '../../lib/apiError'
import type { BoardTask, SprintState, SubTask } from '../../types/board'
import { useToast } from '../ui/toastContext'
import { ProjectDataContext, type NewSprintInput, type ProjectDataValue, type WorkStatus } from './projectDataContext'
import { useShell } from './shellContext'

const workKey = (projectId: number) => ['project', projectId, 'work'] as const
const SPRINT_STATUS_ID: Record<SprintState, number> = { Active: 1, Planned: 2, Completed: 3 }

// Fields the gateway stores, and how. Others (priority, labels, due date, estimate, type) are kept on screen only:
// the gateway has no field or endpoint for them (see docs/api-catalogue.md).
export function ProjectDataProvider({ children }: { children: ReactNode }) {
  const { projects } = useShell()
  const queryClient = useQueryClient()
  const toast = useToast()
  const [loaded, setLoaded] = useState<number[]>([])

  const hasScrum = useCallback((id: number) => projects.find((p) => p.id === id)?.boards.some((b) => b.type === 'scrum') ?? false, [projects])

  const results = useQueries({
    queries: loaded.map((id) => ({
      queryKey: workKey(id),
      // fetchQuery reuses the Dashboard's cached backlog when fresh, or joins a request already in flight.
      queryFn: () => getProjectWork(id, hasScrum(id), () => queryClient.fetchQuery(backlogQuery(id))),
      staleTime: 30_000,
    })),
  })

  const byProject = useMemo(() => {
    const map = new Map<number, (typeof results)[number]>()
    loaded.forEach((id, i) => map.set(id, results[i]))
    return map
  }, [loaded, results])

  const tasks = useMemo(() => results.flatMap((r) => r.data?.tasks ?? []), [results])

  const load = useCallback((id: number) => setLoaded((prev) => (prev.includes(id) ? prev : [...prev, id])), [])
  const reload = useCallback(
    (id: number) => {
      // Backlog first: the work refetch below reads it through fetchQuery, which must see it as stale.
      void queryClient.invalidateQueries({ queryKey: queryKeys.backlog(id) })
      void queryClient.invalidateQueries({ queryKey: workKey(id) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.myTasks })
    },
    [queryClient],
  )

  const statusOf = useCallback(
    (id: number): WorkStatus => {
      const r = byProject.get(id)
      if (!r) return 'idle'
      if (r.data) return 'ready'
      return r.isError ? 'error' : 'loading'
    },
    [byProject],
  )
  const errorOf = useCallback((id: number) => byProject.get(id)?.error ?? null, [byProject])
  const sprintsOf = useCallback((id: number) => byProject.get(id)?.data?.sprints ?? [], [byProject])

  /** Applies `fn` to a project's cached work and returns the previous value (for undo). */
  const patchWork = useCallback(
    (projectId: number, fn: (w: ProjectWork) => ProjectWork) => {
      const prev = queryClient.getQueryData<ProjectWork>(workKey(projectId))
      if (prev) queryClient.setQueryData(workKey(projectId), fn(prev))
      return prev
    },
    [queryClient],
  )

  /** Runs a save; on failure restores the snapshot and shows why. */
  const persist = useCallback(
    async (projectId: number, prev: ProjectWork | undefined, run: () => Promise<unknown>, what: string) => {
      try {
        await run()
      } catch (err) {
        if (prev) queryClient.setQueryData(workKey(projectId), prev)
        toast.error(`${what} was not saved: ${parseApiError(err).message}`)
      } finally {
        // Lists that may show the change (My Tasks, Dashboard) are reloaded. The backlog (sprint progress) is only
        // marked stale, not refetched now: the Board keeps its own optimistic copy; the next reader fetches fresh.
        void queryClient.invalidateQueries({ queryKey: queryKeys.myTasks })
        void queryClient.invalidateQueries({ queryKey: queryKeys.backlog(projectId), refetchType: 'none' })
      }
    },
    [queryClient, toast],
  )

  const findTask = useCallback((id: number) => tasks.find((t) => t.id === id), [tasks])

  const updateTask = useCallback(
    (taskId: number, patch: Partial<BoardTask>) => {
      const task = findTask(taskId)
      if (!task) return
      const key = task.key
      // The parent's sub-task row (card progress, panel list) follows the sub-task's own fields.
      const subPatch: Partial<SubTask> = {}
      if (patch.title !== undefined) subPatch.title = patch.title
      if (patch.statusId !== undefined) subPatch.statusId = patch.statusId
      if (patch.assigneeId !== undefined) subPatch.assigneeId = patch.assigneeId
      const prev = patchWork(task.projectId, (w) => ({
        ...w,
        tasks: w.tasks.map((t) => {
          if (t.id === taskId) return { ...t, ...patch }
          if (t.id === task.parent?.id && t.subtasks.some((s) => s.id === taskId)) return { ...t, subtasks: t.subtasks.map((s) => (s.id === taskId ? { ...s, ...subPatch } : s)) }
          return t
        }),
      }))
      const next = { ...task, ...patch }
      const calls: Array<() => Promise<unknown>> = []
      if ('statusId' in patch && patch.statusId !== task.statusId) calls.push(() => setTaskStatus(task.id, next.statusId))
      if ('assigneeId' in patch && patch.assigneeId !== task.assigneeId) calls.push(() => setTaskAssignee(task.id, next.assigneeId))
      if ('reviewerId' in patch && patch.reviewerId !== task.reviewerId) calls.push(() => setTaskReviewer(task.id, next.reviewerId))
      if ('reporterId' in patch && patch.reporterId !== task.reporterId) calls.push(() => setTaskReporter(task.id, next.reporterId))
      if ('parent' in patch && patch.parent?.id !== task.parent?.id) calls.push(() => setTaskParent(task.id, next.parent?.id ?? null))
      if (('title' in patch && patch.title !== task.title) || ('description' in patch && patch.description !== task.description)) {
        calls.push(async () => {
          // The lists carry no description: load it first so saving a title does not wipe it.
          const description = 'description' in patch ? next.description : (await getTaskDetail(task.id)).description
          return saveTask(task.projectId, { ...next, description, reporterId: next.reporterId || null })
        })
      }
      if (calls.length === 0) return
      void persist(task.projectId, prev, () => calls.reduce((p, c) => p.then(c), Promise.resolve<unknown>(undefined)), key).then(() =>
        // The open task page or panel reads description, history and children from the task itself.
        queryClient.invalidateQueries({ queryKey: queryKeys.task(task.id) }),
      )
    },
    [findTask, patchWork, persist, queryClient],
  )

  const moveTaskToSprint = useCallback(
    (taskId: number, sprintId: number | null) => {
      const task = findTask(taskId)
      if (!task || task.sprintId === sprintId) return
      const prev = patchWork(task.projectId, (w) => ({ ...w, tasks: w.tasks.map((t) => (t.id === taskId ? { ...t, sprintId } : t)) }))
      void persist(task.projectId, prev, () => (sprintId === null ? moveTaskToBacklogApi(task.id) : moveTaskToSprintApi(task.id, sprintId)), `Moving ${task.key}`)
    },
    [findTask, patchWork, persist],
  )

  const addTask = useCallback<ProjectDataValue['addTask']>(
    async (projectId, input) => {
      try {
        await createTask(projectId, input)
        reload(projectId)
        return true
      } catch (err) {
        toast.error(`The task was not created: ${parseApiError(err).message}`)
        return false
      }
    },
    [reload, toast],
  )

  const addSprint = useCallback(
    async (projectId: number, input: NewSprintInput) => {
      try {
        await createSprint(projectId, {
          name: input.name,
          statusId: SPRINT_STATUS_ID[input.status],
          startDate: input.startDate,
          endDate: input.endDate,
          sprintGoal: input.goal,
          storyPoint: input.capacity,
          sprintLeadId: input.leadId,
          description: input.description,
        })
        reload(projectId)
        return true
      } catch (err) {
        toast.error(`The sprint was not created: ${parseApiError(err).message}`)
        return false
      }
    },
    [reload, toast],
  )

  const setSprintStatus = useCallback(
    (projectId: number, sprintId: number, status: SprintState) => {
      if (status === 'Planned') {
        toast.error('Reopening a sprint is not supported by the server yet.')
        return
      }
      const prev = patchWork(projectId, (w) => ({ ...w, sprints: w.sprints.map((s) => (s.id === sprintId ? { ...s, status } : s)) }))
      void persist(projectId, prev, () => (status === 'Active' ? startSprint(sprintId) : completeSprint(sprintId)), status === 'Active' ? 'Starting the sprint' : 'Completing the sprint').then(() =>
        reload(projectId),
      )
    },
    [patchWork, persist, reload, toast],
  )

  const value = useMemo<ProjectDataValue>(
    () => ({ tasks, load, reload, statusOf, errorOf, sprintsOf, updateTask, addTask, moveTaskToSprint, addSprint, setSprintStatus }),
    [tasks, load, reload, statusOf, errorOf, sprintsOf, updateTask, addTask, moveTaskToSprint, addSprint, setSprintStatus],
  )

  return <ProjectDataContext.Provider value={value}>{children}</ProjectDataContext.Provider>
}
