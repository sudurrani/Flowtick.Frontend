import { useState } from 'react'
import { Collapse } from 'react-bootstrap'
import { Link, NavLink, matchPath, useLocation, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo/flowtick.svg'
import logoRound from '../../assets/logo/flowtick-round.svg'
import { cx } from '../../lib/format'
import { autoOpenBoard, projectEntryPath } from '../../lib/projects'
import { paths } from '../../routes/paths'
import type { BoardType, Project } from '../../types/project'
import { ProjectTile } from '../ui/Avatar'
import { ProjectMenu } from './ProjectMenu'
import { useShell } from './shellContext'
import { Tip } from './Tip'
import { UserMenu } from './UserMenu'

interface SidebarProps {
  /** Icon-only state (desktop). Always false inside the mobile drawer. */
  collapsed: boolean
  /** Called after any navigation, so the mobile drawer can close. */
  onNavigate?: () => void
  /** Shows a close button (mobile drawer only). */
  onClose?: () => void
}

const boardIcon: Record<BoardType, string> = {
  scrum: 'bi-kanban',
  kanban: 'bi-layout-three-columns',
}

export function Sidebar({ collapsed, onNavigate, onClose }: SidebarProps) {
  const { projects, projectsStatus, reloadProjects, openProjectModal } = useShell()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const activeProjectId = Number(matchPath('/project/:projectId/*', pathname)?.params.projectId) || null

  // Open the active project's boards whenever navigation lands on a project. Done during
  // render (React's "adjust state when a prop changes" pattern) so the user can still
  // close it by hand afterwards.
  const [openIds, setOpenIds] = useState<Set<number>>(() => new Set(activeProjectId ? [activeProjectId] : []))
  const [seenActiveId, setSeenActiveId] = useState(activeProjectId)
  if (activeProjectId !== seenActiveId) {
    setSeenActiveId(activeProjectId)
    if (activeProjectId) setOpenIds((prev) => new Set(prev).add(activeProjectId))
  }

  function toggleProject(id: number) {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function onProjectClick(project: Project) {
    // Clicking the project you are already in only folds/unfolds its boards.
    if (project.id === activeProjectId) {
      toggleProject(project.id)
      return
    }
    // Otherwise open it, and jump to its board when there is an obvious one.
    setOpenIds((prev) => new Set(prev).add(project.id))
    const board = autoOpenBoard(project)
    if (board) {
      navigate(paths.board(project.id, board.id))
      onNavigate?.()
    }
  }

  return (
    <div className={cx('ft-sb', collapsed && 'is-collapsed')}>
      <div className="ft-sb__logo">
        <Link to={paths.dashboard} onClick={onNavigate} aria-label="Flowtick home">
          {collapsed ? (
            <img src={logoRound} alt="" width={32} height={32} />
          ) : (
            <img src={logo} alt="Flowtick" width={200} />
          )}
        </Link>
        {onClose && (
          <button type="button" className="ft-iconbtn" onClick={onClose} aria-label="Close menu">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav className="ft-sb__body" aria-label="Main">
        <div className="ft-sb__label">Menu</div>
        <Tip label="Home" enabled={collapsed}>
          <NavLink to={paths.dashboard} className="ft-nav" onClick={onNavigate}>
            <i className="bi bi-house-door" aria-hidden="true" />
            <span className="ft-nav__text">Home</span>
          </NavLink>
        </Tip>
        <Tip label="My Tasks" enabled={collapsed}>
          <NavLink to={paths.myTasks} className="ft-nav" onClick={onNavigate}>
            <i className="bi bi-check2-square" aria-hidden="true" />
            <span className="ft-nav__text">My Tasks</span>
          </NavLink>
        </Tip>
        <Tip label="Reports (coming soon)" enabled={collapsed}>
          <button type="button" className="ft-nav ft-nav--soon" aria-disabled="true">
            <i className="bi bi-bar-chart-line" aria-hidden="true" />
            <span className="ft-nav__text">Reports</span>
            <span className="ft-soon">Soon</span>
          </button>
        </Tip>
        <Tip label="Timesheet" enabled={collapsed}>
          <NavLink to={paths.timesheet} className="ft-nav" onClick={onNavigate}>
            <i className="bi bi-clock-history" aria-hidden="true" />
            <span className="ft-nav__text">Timesheet</span>
          </NavLink>
        </Tip>

        <div className="ft-sb__divider" />
        <div className="ft-sb__label">Projects</div>

        {!collapsed && projectsStatus === 'loading' && (
          <div className="ft-sb__note" role="status">
            <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Loading projects…
          </div>
        )}
        {!collapsed && projectsStatus === 'error' && (
          <div className="ft-sb__note is-error" role="alert">
            Could not load projects.{' '}
            <button type="button" className="ft-sb__retry" onClick={reloadProjects}>
              Retry
            </button>
          </div>
        )}
        {!collapsed && projectsStatus === 'ready' && projects.length === 0 && <div className="ft-sb__note">No projects yet.</div>}

        {projects.map((project) => {
          const isActive = project.id === activeProjectId
          const isOpen = openIds.has(project.id)
          const boardsId = `ft-boards-${project.id}`

          return (
            <div key={project.id}>
              <div className={cx('ft-proj', isActive && 'is-active')}>
                {collapsed ? (
                  <Tip label={project.name}>
                    <Link
                      to={projectEntryPath(project)}
                      className="ft-proj__main"
                      onClick={onNavigate}
                      aria-label={project.name}
                    >
                      <ProjectTile name={project.name} color={project.color} size={20} fontSize={11} />
                    </Link>
                  </Tip>
                ) : (
                  <>
                    <button
                      type="button"
                      className="ft-proj__main"
                      aria-expanded={isOpen}
                      aria-controls={boardsId}
                      onClick={() => onProjectClick(project)}
                    >
                      <ProjectTile name={project.name} color={project.color} size={20} fontSize={11} />
                      <span className="ft-proj__name">{project.name}</span>
                      <i className={cx('bi bi-chevron-right ft-proj__chev', isOpen && 'is-open')} aria-hidden="true" />
                    </button>
                    <ProjectMenu project={project} onNavigate={onNavigate} />
                  </>
                )}
              </div>

              {!collapsed && (
                <Collapse in={isOpen}>
                  <div id={boardsId}>
                    <ul className="ft-boards">
                      {project.boards.map((board) => (
                        <li key={board.id}>
                          <NavLink to={paths.board(project.id, board.id)} className="ft-board" onClick={onNavigate}>
                            <i className={cx('bi', boardIcon[board.type])} aria-hidden="true" />
                            <span className="ft-board__name">{board.name}</span>
                          </NavLink>
                        </li>
                      ))}
                      {project.boards.length === 0 && <li className="ft-board ft-board--empty">No boards yet</li>}
                    </ul>
                  </div>
                </Collapse>
              )}
            </div>
          )
        })}

        <Tip label="New project" enabled={collapsed}>
          <button type="button" className="ft-nav ft-nav--add" onClick={() => openProjectModal()}>
            <i className="bi bi-plus-circle" aria-hidden="true" />
            <span className="ft-nav__text">New project</span>
          </button>
        </Tip>
      </nav>

      <div className="ft-sb__foot">
        <UserMenu variant="card" compact={collapsed} onNavigate={onNavigate} />
      </div>
    </div>
  )
}
