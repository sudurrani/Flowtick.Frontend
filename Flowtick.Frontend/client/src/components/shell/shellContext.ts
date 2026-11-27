import { createContext, useContext } from 'react'
import type { Project } from '../../types/project'
import type { CurrentUser } from '../../types/user'

export type ModalState =
  | { type: 'member'; project: Project }
  | { type: 'board'; project: Project }
  | { type: 'project'; project?: Project }
  | { type: 'delete'; project: Project }
  | { type: 'sprint'; project: Project }

export interface ShellContextValue {
  user: CurrentUser
  /** The signed-in person's projects (GET flowtick/projects/me). Empty while loading or signed out. */
  projects: Project[]
  projectsStatus: 'loading' | 'error' | 'ready'
  /** Loads the project list again (after creating, editing or deleting a project, a board or a member). */
  reloadProjects: () => void

  collapsed: boolean
  toggleCollapsed: () => void
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void

  modal: ModalState | null
  openAddMember: (project: Project) => void
  openAddBoard: (project: Project) => void
  /** No argument creates a project; passing one edits it. */
  openProjectModal: (project?: Project) => void
  openDeleteProject: (project: Project) => void
  openCreateSprint: (project: Project) => void
  closeModal: () => void
}

export const ShellContext = createContext<ShellContextValue | null>(null)

export function useShell(): ShellContextValue {
  const value = useContext(ShellContext)
  if (!value) throw new Error('useShell must be used inside <ShellProvider>')
  return value
}
