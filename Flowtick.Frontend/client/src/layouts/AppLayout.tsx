import { Offcanvas } from 'react-bootstrap'
import { Outlet } from 'react-router-dom'
import { ModalHost } from '../components/modals/ModalHost'
import { Header } from '../components/shell/Header'
import { ProjectDataProvider } from '../components/shell/ProjectDataProvider'
import { ShellProvider } from '../components/shell/ShellProvider'
import { SessionExpiredModal } from '../components/shell/SessionExpiredModal'
import { Sidebar } from '../components/shell/Sidebar'
import { useShell } from '../components/shell/shellContext'
import { useIsMobile } from '../hooks/useIsMobile'
import { cx } from '../lib/format'
import './app-shell.css'

// Authenticated shell (sidebar + header + global modals), replacing Views/Shared/_FlowtickLayout.cshtml.
// Pages inside it need a session: see RequireAuth in routes/guards.tsx.
function AppFrame() {
  const { collapsed, mobileOpen, setMobileOpen } = useShell()
  const isMobile = useIsMobile()
  const closeDrawer = () => setMobileOpen(false)

  return (
    <div className={cx('ft-app', !isMobile && collapsed && 'is-collapsed')}>
      <a className="ft-skip" href="#main-content">
        Skip to content
      </a>

      {isMobile ? (
        <Offcanvas
          show={mobileOpen}
          onHide={closeDrawer}
          placement="start"
          aria-label="Main navigation"
          className="ft-sb-drawer"
        >
          <Sidebar collapsed={false} onNavigate={closeDrawer} onClose={closeDrawer} />
        </Offcanvas>
      ) : (
        <aside className="ft-app__sidebar">
          <Sidebar collapsed={collapsed} />
        </aside>
      )}

      <div className="ft-app__main">
        <Header />
        <main id="main-content" className="ft-app__content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>

      <ModalHost />
      <SessionExpiredModal />
    </div>
  )
}

export function AppLayout() {
  return (
    <ShellProvider>
      <ProjectDataProvider>
        <AppFrame />
      </ProjectDataProvider>
    </ShellProvider>
  )
}
