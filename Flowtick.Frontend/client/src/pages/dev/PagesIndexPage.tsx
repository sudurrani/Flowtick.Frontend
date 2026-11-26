import { Link } from 'react-router-dom'
import { paths } from '../../routes/paths'
import { SessionTools } from './SessionTools'
import './pages-index.css'

type Status = 'done' | 'design' | 'soon'

interface Entry {
  name: string
  route: string
  /** Where to click; omit for entries that have no page yet. */
  to?: string
  legacy: string
  status: Status
  note?: string
}

interface Group {
  title: string
  entries: Entry[]
}

const statusLabel: Record<Status, string> = { done: 'Done', design: 'Design only', soon: 'Soon' }

// Developer index of every screen. Keep it in step with routes/router.tsx and the table in
// README.md: add a row here when a page or a preview variant is added.
// Only routed in development (see router.tsx); it is not part of the product.
const groups: Group[] = [
  {
    title: 'Public',
    entries: [
      { name: 'Landing', route: '/', to: '/', legacy: 'App/See', status: 'done' },
      { name: 'Sign in', route: '/auth/login', to: paths.login, legacy: 'Auth/Login', status: 'done', note: 'Real sign-in (Phase 1, section 2). Signed in, it forwards to ?redirect= or Home' },
      { name: 'Sign up: email', route: '/auth/signup', to: '/auth/signup', legacy: 'Auth/SignUp', status: 'design', note: 'Five steps: email, verify, account, work type, project' },
      { name: 'Forgot password', route: '/auth/forgot-password', to: paths.forgotPassword, legacy: 'Forgot/Password', status: 'design' },
      { name: 'Reset password', route: '/auth/reset-password?email=&code=', to: `${paths.resetPassword}?email=shahid.ullah@example.com&code=abc123`, legacy: 'Password/Reset', status: 'design' },
      { name: 'Reset password: done', route: '…&state=done', to: `${paths.resetPassword}?email=shahid.ullah@example.com&code=abc123&state=done`, legacy: '', status: 'design', note: 'Preview variant' },
      { name: 'Reset password: expired', route: '…&state=expired', to: `${paths.resetPassword}?email=shahid.ullah@example.com&code=abc123&state=expired`, legacy: '', status: 'design', note: 'Preview variant' },
      { name: 'Invitation', route: '/invitation?flowtick=&email=&project=', to: `${paths.invitation}?flowtick=abc123&email=nauman@example.com&project=Fophex-ERP`, legacy: 'Project/Invitation', status: 'design' },
      { name: 'Invitation: new user', route: '…&state=new', to: `${paths.invitation}?flowtick=abc123&email=nauman@example.com&project=Fophex-ERP&state=new`, legacy: '', status: 'design', note: 'Preview variant' },
      { name: 'Invitation: expired', route: '…&state=expired', to: `${paths.invitation}?flowtick=abc123&email=nauman@example.com&project=Fophex-ERP&state=expired`, legacy: '', status: 'design', note: 'Preview variant' },
      { name: 'Not found', route: '* (any unknown address)', to: '/no-such-page', legacy: '', status: 'done' },
    ],
  },
  {
    title: 'App (signed in)',
    entries: [
      { name: 'Home (dashboard)', route: '/dashboard', to: paths.dashboard, legacy: 'Dashboard/Main', status: 'design' },
      { name: 'My Tasks', route: '/my-tasks', to: paths.myTasks, legacy: '(new)', status: 'design' },
      { name: 'Timesheet', route: '/timesheet', to: paths.timesheet, legacy: 'Timesheet/List', status: 'design' },
      { name: 'My Profile', route: '/profile', to: paths.profile, legacy: 'User/Profile', status: 'design' },
      { name: 'Board (Scrum)', route: '/project/:projectId/board/:boardId', to: paths.board(1, 101), legacy: 'Board/Project', status: 'design', note: 'Sample: Fophex-ERP, Default Scrum Board' },
      { name: 'Board (Kanban)', route: '/project/:projectId/board/:boardId', to: paths.board(1, 102), legacy: 'Board/Project', status: 'design', note: 'Sample: Support Kanban' },
      { name: 'Backlog', route: '/project/:projectId/backlog', to: paths.backlog(1), legacy: 'Project/Backlog', status: 'design' },
      { name: 'Project settings', route: '/project/:projectId/settings', to: paths.settings(1), legacy: 'Project/Settings', status: 'design', note: 'Owner view' },
      { name: 'Project settings (read-only)', route: '/project/:projectId/settings', to: paths.settings(3), legacy: '', status: 'design', note: 'Contributor view (BHA Website)' },
      { name: 'Task page', route: '/task/:taskId', to: paths.task('ERP-13'), legacy: 'Task/Detail', status: 'design', note: 'Also opens as a side panel from the Board, Backlog and My Tasks (?task=KEY)' },
    ],
  },
  {
    title: 'Not built yet',
    entries: [
      { name: 'Notification centre', route: '(behind the bell)', legacy: '', status: 'soon', note: 'See README, Future' },
      { name: 'User Settings', route: '(user menu, Settings)', legacy: '', status: 'soon', note: 'Appearance, notification preferences, account' },
    ],
  },
]

export default function PagesIndexPage() {
  return (
    <div className="pi">
      <header className="pi-head">
        <h1>Flowtick pages</h1>
        <p>
          Every screen in the new app, for development only. <strong>Design only</strong> means it runs on sample data until Step 4. The README has the same table with the legacy routes.
        </p>
      </header>

      <SessionTools />

      {groups.map((g) => (
        <section key={g.title} className="pi-group" aria-label={g.title}>
          <h2>{g.title}</h2>
          <table className="pi-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>Route</th>
                <th>Replaces</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {g.entries.map((e) => (
                <tr key={e.name + e.route + (e.to ?? '')}>
                  <td>
                    {e.to ? <Link to={e.to}>{e.name}</Link> : <span className="pi-muted">{e.name}</span>}
                    {e.note && <div className="pi-note">{e.note}</div>}
                  </td>
                  <td>
                    <code>{e.route}</code>
                  </td>
                  <td className="pi-muted">{e.legacy || '—'}</td>
                  <td>
                    <span className={`pi-status is-${e.status}`}>{statusLabel[e.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  )
}
