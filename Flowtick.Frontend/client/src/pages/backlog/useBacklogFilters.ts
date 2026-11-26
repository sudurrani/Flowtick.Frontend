import { useCallback, useState } from 'react'
import type { Priority } from '../../types/board'

export interface BacklogFilters {
  assignees: number[]
  types: number[]
  priorities: Priority[]
  statuses: number[]
}

export const emptyBacklogFilters: BacklogFilters = { assignees: [], types: [], priorities: [], statuses: [] }

const keyFor = (projectId: number) => `flowtick.backlog.${projectId}.filters`

function read(projectId: number): BacklogFilters {
  try {
    const raw = localStorage.getItem(keyFor(projectId))
    return raw ? { ...emptyBacklogFilters, ...JSON.parse(raw) } : emptyBacklogFilters
  } catch {
    return emptyBacklogFilters
  }
}

// Backlog filters are remembered per project.
export function useBacklogFilters(projectId: number) {
  const [filters, setFilters] = useState<BacklogFilters>(() => read(projectId))

  const update = useCallback(
    (next: BacklogFilters) => {
      setFilters(next)
      try {
        localStorage.setItem(keyFor(projectId), JSON.stringify(next))
      } catch {
        // Storage can be blocked (private mode); the filters just are not remembered.
      }
    },
    [projectId],
  )

  const activeCount = filters.assignees.length + filters.types.length + filters.priorities.length + filters.statuses.length
  return { filters, update, activeCount }
}
