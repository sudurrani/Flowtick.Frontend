import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { mockProjects, mockUser } from '../../lib/mockShell'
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
      // TODO (Step 4): load the user and projects from the API instead of mock data.
      user: mockUser,
      projects: mockProjects,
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
  }, [collapsed, toggleCollapsed, mobileOpen, modal])

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>
}
