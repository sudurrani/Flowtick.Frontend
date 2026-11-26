import { paths } from '../routes/paths'
import type { Board, Project } from '../types/project'

/**
 * The board a click on a project should open by itself: the only board, or else the first
 * scrum board. With several boards and no scrum board there is no obvious choice, so nothing
 * opens and the user picks one.
 */
export function autoOpenBoard(project: Project): Board | undefined {
  if (project.boards.length === 1) return project.boards[0]
  return project.boards.find((b) => b.type === 'scrum')
}

/** Where a project link goes: its auto-open board, else its first board, else its backlog. */
export function projectEntryPath(project: Project): string {
  const board = autoOpenBoard(project) ?? project.boards[0]
  return board ? paths.board(project.id, board.id) : paths.backlog(project.id)
}

/** Completed share of a project's tasks, 0 to 100. */
export function progressPercent(project: Project): number {
  const total = project.totalTasks ?? 0
  if (total === 0) return 0
  return Math.round(((project.completedTasks ?? 0) * 100) / total)
}
