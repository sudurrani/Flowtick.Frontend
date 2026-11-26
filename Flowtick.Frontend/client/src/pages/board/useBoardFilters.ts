import { useCallback, useState } from 'react'
import type { Priority } from '../../types/board'

export interface BoardFilters {
  assignees: number[]
  types: number[]
  priorities: Priority[]
  /** Hide everything on the cards except the title. */
  onlyTitle: boolean
}

export const emptyFilters: BoardFilters = { assignees: [], types: [], priorities: [], onlyTitle: false }

const keyFor = (boardId: number) => `flowtick.board.${boardId}.filters`

function read(boardId: number): BoardFilters {
  try {
    const raw = localStorage.getItem(keyFor(boardId))
    return raw ? { ...emptyFilters, ...JSON.parse(raw) } : emptyFilters
  } catch {
    return emptyFilters
  }
}

// Filters are remembered per board. (The legacy page shared one set across every board.)
export function useBoardFilters(boardId: number) {
  const [filters, setFilters] = useState<BoardFilters>(() => read(boardId))

  const update = useCallback(
    (next: BoardFilters) => {
      setFilters(next)
      try {
        localStorage.setItem(keyFor(boardId), JSON.stringify(next))
      } catch {
        // Storage can be blocked (private mode); the filters just are not remembered.
      }
    },
    [boardId],
  )

  const activeCount = filters.assignees.length + filters.types.length + filters.priorities.length
  return { filters, update, activeCount }
}

/** Remembered sprint choice for a board. */
export function readSprintChoice(boardId: number): number | null {
  try {
    const raw = localStorage.getItem(`flowtick.board.${boardId}.sprint`)
    return raw === null ? null : Number(raw)
  } catch {
    return null
  }
}

export function saveSprintChoice(boardId: number, sprintId: number) {
  try {
    localStorage.setItem(`flowtick.board.${boardId}.sprint`, String(sprintId))
  } catch {
    // not remembered
  }
}
