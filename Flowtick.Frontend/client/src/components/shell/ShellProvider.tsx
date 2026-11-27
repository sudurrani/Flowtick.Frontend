import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useMyProjects, useProfile } from '../../hooks/queries'
import type { CurrentUser } from '../../types/user'
import { useSession } from '../auth/sessionContext'
import { ShellContext, type ModalState, type ShellContextValue } from './shellContext'

const COLLAPSED_KEY = 'flowtick.sidebar.collapsed'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1'
  } catch {
    return false
  }
}

function persistCollapsed(value: boolean) {
  try {
    localStorage.setItem(COLLAPSED_KEY, value ? '1' : '0')
  } catch {
    // Storage can be blocked (private mode); the preference just isn't remembered.
  }
}

export function ShellProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [modal, setModal] = useState<ModalState | null>(null)

  // The signed-in person: the profile once loaded, the token's claims until then.
  const session = useSession()
  const profile = useProfile()
  const user = useMemo<CurrentUser>(() => {
    const p = profile.data
    const s = session.user
    return {
      id: p?.id || s?.id || 0,
      name: p?.fullName || s?.name || 'Signed out',
      email: p?.email || s?.email || '',
      title: '',
      colorCode: p?.colorCode || undefined,
    }
  }, [profile.data, session.user])

  const projectsQuery = useMyProjects()
  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data])
  const projectsStatus: ShellContextValue['projectsStatus'] = projectsQuery.isError ? 'error' : projectsQuery.isPending && projectsQuery.fetchStatus !== 'idle' ? 'loading' : 'ready'
  const refetchProjects = projectsQuery.refetch
  const reloadProjects = useCallback(() => void refetchProjects(), [refetchProjects])

  const toggleCollapsed = useCallback(() => {
    const next = !collapsed
    setCollapsed(next)
    persistCollapsed(next)
  }, [collapsed])

  const value = useMemo<ShellContextValue>(() => {
    const open = (next: ModalState) => {
      setMobileOpen(false)
      setModal(next)
    }
    return {
      user,
      projects,
      projectsStatus,
      reloadProjects,
      collapsed,
      toggleCollapsed,
      mobileOpen,
      setMobileOpen,
      modal,
      openAddMember: (project) => open({ type: 'member', project }),
      openAddBoard: (project) => open({ type: 'board', project }),
      openProjectModal: (project) => open({ type: 'project', project }),
      openDeleteProject: (project) => open({ type: 'delete', project }),
      openCreateSprint: (project) => open({ type: 'sprint', project }),
      closeModal: () => setModal(null),
    }
  }, [user, projects, projectsStatus, reloadProjects, collapsed, toggleCollapsed, mobileOpen, modal])

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>
}
