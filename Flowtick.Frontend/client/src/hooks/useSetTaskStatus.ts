import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { MyTask } from '../api/myTasks'
import { setTaskStatus } from '../api/work'
import { useProjectData } from '../components/shell/projectDataContext'
import { useToast } from '../components/ui/toastContext'
import { parseApiError } from '../lib/apiError'
import { queryKeys } from './queries'

/**
 * Changes a task's status from the cross-project lists (My Tasks, Dashboard). The "my tasks" list changes at once.
 * If the task's project is loaded, the shared store saves it (so the Board and Backlog follow); otherwise it is
 * saved directly (PUT flowtick/tasks/{id}/status). On failure the list is restored and an error shown.
 */
export function useSetTaskStatus() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const { tasks, updateTask } = useProjectData()

  return useCallback(
    (task: { id: number; code: string }, statusId: number) => {
      const prev = queryClient.getQueryData<MyTask[]>(queryKeys.myTasks)
      if (prev) queryClient.setQueryData<MyTask[]>(queryKeys.myTasks, prev.map((t) => (t.id === task.id ? { ...t, statusId } : t)))

      if (tasks.some((t) => t.id === task.id)) {
        updateTask(task.id, { statusId })
        return
      }
      setTaskStatus(task.id, statusId)
        .catch((err) => {
          if (prev) queryClient.setQueryData(queryKeys.myTasks, prev)
          toast.error(`${task.code} was not saved: ${parseApiError(err).message}`)
        })
        .finally(() => void queryClient.invalidateQueries({ queryKey: queryKeys.myTasks }))
    },
    [queryClient, toast, tasks, updateTask],
  )
}
