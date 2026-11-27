import { matchPath, useLocation } from 'react-router-dom'
import type { Board, Project } from '../../types/project'
import { useProjectData } from './projectDataContext'
import { useShell } from './shellContext'

export type PageSection = 'home' | 'mytasks' | 'timesheet' | 'profile' | 'task' | 'board' | 'backlog' | 'settings' | 'other'

export interface PageContext {
  section: PageSection
  /** Plain title for pages outside a project. */
  title: string
  project?: Project
  board?: Board
}

// Works out what the header should show from the URL.
export function usePageContext(): PageContext {
  const { pathname, search } = useLocation()
  const { projects } = useShell()
  const { tasks } = useProjectData()

  const boardMatch = matchPath('/project/:projectId/board/:boardId', pathname)
  if (boardMatch) {
    const project = projects.find((p) => p.id === Number(boardMatch.params.projectId))
    const board = project?.boards.find((b) => b.id === Number(boardMatch.params.boardId))
    return { section: 'board', title: board?.name ?? 'Board', project, board }
  }

  const backlogMatch = matchPath('/project/:projectId/backlog', pathname)
  if (backlogMatch) {
    const project = projects.find((p) => p.id === Number(backlogMatch.params.projectId))
    return { section: 'backlog', title: 'Backlog', project }
  }

  const settingsMatch = matchPath('/project/:projectId/settings', pathname)
  if (settingsMatch) {
    const project = projects.find((p) => p.id === Number(settingsMatch.params.projectId))
    return { section: 'settings', title: 'Settings', project }
  }

  if (matchPath('/dashboard', pathname)) return { section: 'home', title: 'Home' }
  if (matchPath('/my-tasks', pathname)) return { section: 'mytasks', title: 'My Tasks' }
  if (matchPath('/timesheet', pathname)) return { section: 'timesheet', title: 'Timesheet' }
  if (matchPath('/profile', pathname)) return { section: 'profile', title: 'My Profile' }
  const taskMatch = matchPath('/task/:taskId', pathname)
  if (taskMatch) {
    const key = taskMatch.params.taskId ?? ''
    const hint = Number(new URLSearchParams(search).get('project')) || 0
    const task = tasks.find((t) => t.key === key && (!hint || t.projectId === hint))
    const project = projects.find((p) => p.id === (task?.projectId ?? hint))
    return { section: 'task', title: key, project }
  }
  return { section: 'other', title: '' }
}
