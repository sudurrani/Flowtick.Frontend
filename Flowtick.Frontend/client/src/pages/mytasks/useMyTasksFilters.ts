import { useCallback, useState } from 'react'
import type { Priority } from '../../types/board'

export type GroupBy = 'project' | 'status' | 'priority'

export interface MyTasksFilters {
  projects: number[]
  types: number[]
  priorities: Priority[]
  statuses: number[]
  groupBy: GroupBy
  showDone: boolean
}

export const emptyMyTasksFilters: MyTasksFilters = { projects: [], types: [], priorities: [], statuses: [], groupBy: 'project', showDone: false }

const KEY = 'flowtick.mytasks.filters'

function read(): MyTasksFilters {
  try {
    const raw = localStorage.getItem(KEY)
    const saved = raw ? { ...emptyMyTasksFilters, ...JSON.parse(raw) } : emptyMyTasksFilters
    // "Due date" grouping was removed (the gateway has no due dates); an old saved choice falls back to Project.
    return ['project', 'status', 'priority'].includes(saved.groupBy) ? saved : { ...saved, groupBy: 'project' }
  } catch {
    return emptyMyTasksFilters
  }
}

// My Tasks filters and grouping are remembered for the signed-in user.
export function useMyTasksFilters() {
  const [filters, setFilters] = useState<MyTasksFilters>(read)

  const update = useCallback((next: MyTasksFilters) => {
    setFilters(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Storage can be blocked (private mode); the choices just are not remembered.
    }
  }, [])

  const activeCount = filters.projects.length + filters.types.length + filters.priorities.length + filters.statuses.length
  return { filters, update, activeCount }
}
