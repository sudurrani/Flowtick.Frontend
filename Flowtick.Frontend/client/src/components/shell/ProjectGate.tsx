import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { paths } from '../../routes/paths'
import type { Project } from '../../types/project'
import { ErrorPanel, LoadingPanel } from '../ui/StatePanel'
import { useShell } from './shellContext'

/**
 * Finds a project in the signed-in person's list and renders `children` with it. While the list is loading it
 * shows a loading panel (instead of flashing "not found"); on error a retry; for an unknown id a short message.
 */
export function ProjectGate({ projectId, children }: { projectId: number; children: (project: Project) => ReactNode }) {
  const { projects, projectsStatus, reloadProjects } = useShell()
  const project = projects.find((p) => p.id === projectId)
  if (project) return <>{children(project)}</>
  if (projectsStatus === 'loading') return <LoadingPanel label="Loading project…" />
  if (projectsStatus === 'error') return <ErrorPanel error={new Error('Could not load your projects.')} onRetry={reloadProjects} />
  return (
    <div className="ps-missing" style={{ textAlign: 'center', padding: '48px 16px' }}>
      <i className="bi bi-folder-x" aria-hidden="true" style={{ fontSize: 28, color: 'var(--ft-muted)' }} />
      <p>This project does not exist, or you are not a member of it.</p>
      <Link to={paths.dashboard}>Back to Home</Link>
    </div>
  )
}
