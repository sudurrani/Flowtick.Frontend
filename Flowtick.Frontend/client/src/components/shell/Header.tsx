import { Link, useSearchParams } from 'react-router-dom'
import { useIsMobile } from '../../hooks/useIsMobile'
import { cx } from '../../lib/format'
import { paths } from '../../routes/paths'
import { ProjectTile } from '../ui/Avatar'
import { NotificationsMenu } from './NotificationsMenu'
import { useShell } from './shellContext'
import { Tip } from './Tip'
import { usePageContext, type PageContext } from './usePageContext'
import { UserMenu } from './UserMenu'

/** Icon tile for the page heading. Scrum is teal, Kanban violet, so the board type reads at a glance. */
function headingIcon(page: PageContext): { icon: string; violet?: boolean; hint?: string } {
  switch (page.section) {
    case 'home':
      return { icon: 'bi-house-door' }
    case 'mytasks':
      return { icon: 'bi-check2-square' }
    case 'timesheet':
      return { icon: 'bi-clock-history' }
    case 'profile':
      return { icon: 'bi-person-circle' }
    case 'task':
      return { icon: 'bi-check2-square' }
    case 'backlog':
      return { icon: 'bi-list-check' }
    case 'settings':
      return { icon: 'bi-gear' }
    case 'board':
      return page.board?.type === 'kanban'
        ? { icon: 'bi-layout-three-columns', violet: true, hint: 'Kanban board' }
        : { icon: 'bi-kanban', hint: 'Scrum board' }
    default:
      return { icon: 'bi-grid' }
  }
}

export function Header() {
  const { collapsed, toggleCollapsed, setMobileOpen } = useShell()
  const isMobile = useIsMobile()
  const page = usePageContext()
  // The search text lives in the address (?q=) so the page below (the board) can filter by it.
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  function setQuery(value: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set('q', value)
        else next.delete('q')
        return next
      },
      { replace: true },
    )
  }

  const { project, board } = page
  const inProject = (page.section === 'board' || page.section === 'backlog') && !!project
  // The task page shows the project in its breadcrumb too, but not the search and the view switch.
  const showCrumbs = (inProject || page.section === 'task' || page.section === 'settings') && !!project
  const hasScrum = !!project?.boards.some((b) => b.type === 'scrum')
  // The board toggle goes to the board being viewed, else the project's first board.
  const boardTarget = board ?? project?.boards[0]
  const head = headingIcon(page)

  return (
    <header className="ft-header">
      <div className="ft-header__left">
        <button
          type="button"
          className="ft-iconbtn"
          onClick={() => (isMobile ? setMobileOpen(true) : toggleCollapsed())}
          aria-label={isMobile ? 'Open menu' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={isMobile ? undefined : !collapsed}
        >
          <i className={cx('bi', isMobile ? 'bi-list' : 'bi-layout-sidebar')} aria-hidden="true" />
        </button>

        <div className="ft-pagehead">
          {showCrumbs ? (
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="ft-bc">
                <li>
                  <Link to={paths.dashboard} className="ft-bc__item">
                    <i className="bi bi-grid-3x3-gap ft-bc__icon" aria-hidden="true" />
                    <span className="ft-bc__text">Projects</span>
                  </Link>
                </li>
                <li>
                  <span className="ft-bc__item ft-bc__item--project">
                    <ProjectTile name={project.name} color={project.color} size={16} fontSize={10} />
                    <span className="ft-bc__text">{project.name}</span>
                  </span>
                </li>
                <li aria-current="page">
                  <h1 className="ft-bc__item ft-bc__item--current" title={head.hint}>
                    <i className={cx('bi ft-bc__icon', head.icon, head.violet && 'ft-bc__icon--violet')} aria-hidden="true" />
                    <span className="ft-bc__text">{page.title}</span>
                  </h1>
                </li>
              </ol>
            </nav>
          ) : (
            <h1 className="ft-bc__item ft-bc__item--current">
              <i className={cx('bi ft-bc__icon', head.icon)} aria-hidden="true" />
              <span className="ft-bc__text">{page.title}</span>
            </h1>
          )}
        </div>
      </div>

      <div className="ft-header__right">
        {inProject && (
          <>
            <div className="ft-search">
              <i className="bi bi-search" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks…"
                aria-label="Search tasks"
                autoComplete="off"
              />
            </div>

            <div className="ft-seg" role="group" aria-label="View">
              {boardTarget && (
                <Link
                  to={paths.board(project.id, boardTarget.id)}
                  className={cx('ft-seg__btn', page.section === 'board' && 'is-active')}
                  aria-current={page.section === 'board' ? 'page' : undefined}
                >
                  <i className="bi bi-kanban" aria-hidden="true" /> Board
                </Link>
              )}
              {hasScrum && (
                <Link
                  to={paths.backlog(project.id)}
                  className={cx('ft-seg__btn', page.section === 'backlog' && 'is-active')}
                  aria-current={page.section === 'backlog' ? 'page' : undefined}
                >
                  <i className="bi bi-layout-text-sidebar" aria-hidden="true" /> Backlog
                </Link>
              )}
            </div>
          </>
        )}

        <NotificationsMenu />

        <Tip label="Settings (coming soon)" placement="bottom">
          <button type="button" className="ft-iconbtn" aria-disabled="true" aria-label="Settings (coming soon)">
            <i className="bi bi-gear" aria-hidden="true" />
          </button>
        </Tip>
        <Tip label="Help (coming soon)" placement="bottom">
          <button type="button" className="ft-iconbtn" aria-disabled="true" aria-label="Help (coming soon)">
            <i className="bi bi-question-circle" aria-hidden="true" />
          </button>
        </Tip>

        <UserMenu variant="avatar" />
      </div>
    </header>
  )
}
