import { Link } from 'react-router-dom'
import { paths } from '../../routes/paths'
import { fixedValues } from './fixedValues'
import { SessionTools } from './SessionTools'
import './pages-index.css'

type Status = 'done' | 'soon'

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

const statusLabel: Record<Status, string> = { done: 'Done', soon: 'Soon' }

const fromSidebar = 'Open it from the sidebar: project, board and task ids depend on the account'

// Developer index of every screen. Keep it in step with routes/router.tsx and the table in
// README.md: add a row here when a page or a preview variant is added.
// Only routed in development (see router.tsx); it is not part of the product.
const groups: Group[] = [
  {
    title: 'Public',
    entries: [
      { name: 'Landing', route: '/', to: '/', legacy: 'App/See', status: 'done' },
      { name: 'Sign in', route: '/auth/login', to: paths.login, legacy: 'Auth/Login', status: 'done', note: 'Real sign-in (Phase 1, section 2). Signed in, it forwards to ?redirect= or Home' },
      { name: 'Sign up: email', route: '/auth/signup', to: '/auth/signup', legacy: 'Auth/SignUp', status: 'done', note: 'Real API (Phase 1, section 3). Five steps: email, verify, account, work type, project. Sending a code emails the address' },
      { name: 'Forgot password', route: '/auth/forgot-password', to: paths.forgotPassword, legacy: 'Forgot/Password', status: 'done', note: 'Real API (section 4). Sends a real email for a registered address' },
      { name: 'Reset password', route: '/auth/reset-password?email=&code=', to: `${paths.resetPassword}?email=shahid.ullah@example.com&code=abc123`, legacy: 'Password/Reset', status: 'done', note: 'Real API. This sample link is not valid, so submitting shows the expired screen. The legacy address /Password/Reset?… redirects here' },
      { name: 'Reset password: link incomplete', route: '/auth/reset-password', to: paths.resetPassword, legacy: '', status: 'done', note: 'No email or code in the link' },
      { name: 'Invitation', route: '/invitation?flowtick=&email=&project=', to: `${paths.invitation}?flowtick=abc123&email=nauman@example.com&project=Fophex-ERP`, legacy: 'Project/Invitation', status: 'done', note: 'Real API (section 5). This sample address has no account, so it offers "Create account and join"; the sample code is not real, so Join gives "no longer valid". The legacy address /Project/Invitation?… redirects here' },
      { name: 'Invitation: link incomplete', route: '/invitation', to: paths.invitation, legacy: '', status: 'done', note: 'No code, email or project in the link' },
      { name: 'Not found', route: '* (any unknown address)', to: '/no-such-page', legacy: '', status: 'done' },
    ],
  },
  {
    title: 'App (signed in)',
    entries: [
      { name: 'Home (dashboard)', route: '/dashboard', to: paths.dashboard, legacy: 'Dashboard/Main', status: 'done', note: 'Real data (Phase 5): your tasks, projects and active sprints. Analytics, activity and charts not shown (no endpoint)' },
      { name: 'My Tasks', route: '/my-tasks', to: paths.myTasks, legacy: '(new)', status: 'done', note: 'flowtick/tasks (Phase 5). The side panel opens with ?task=<task id>' },
      { name: 'Timesheet', route: '/timesheet', to: paths.timesheet, legacy: 'Timesheet/List', status: 'done', note: 'ess/timesheets (Phase 4). Save sends only edited rows' },
      { name: 'My Profile', route: '/profile', to: paths.profile, legacy: 'User/Profile', status: 'done' },
      { name: 'Board (Scrum or Kanban)', route: '/project/:projectId/board/:boardId', legacy: 'Board/Project', status: 'done', note: fromSidebar },
      { name: 'Backlog', route: '/project/:projectId/backlog', legacy: 'Project/Backlog', status: 'done', note: `${fromSidebar}. Only projects with a Scrum board` },
      { name: 'Project settings', route: '/project/:projectId/settings', legacy: 'Project/Settings', status: 'done', note: 'Sidebar project menu. Contributors and Readers see it read-only' },
      { name: 'Task page', route: '/task/:taskKey?project=:projectId', legacy: 'Task/Detail', status: 'done', note: 'Open a task from a Board, Backlog or My Tasks. Also a side panel there (?task=)' },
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
          Every screen in the new app, for development only. All of them use the real API now. The README has the same table with the legacy routes.
        </p>
      </header>

      <SessionTools />

      <section className="pi-group" aria-label="Fixed values (to revisit)">
        <h2>Fixed values (to revisit)</h2>
        <p className="pi-note pi-intro">Hard-coded in the frontend because the gateway has no endpoint for them yet. Add a row in <code>src/pages/dev/fixedValues.ts</code> when you hard-code another.</p>
        <table className="pi-table">
          <thead>
            <tr>
              <th>Value</th>
              <th>Fixed as</th>
              <th>Where in code</th>
              <th>Why fixed</th>
              <th>Revisit when</th>
            </tr>
          </thead>
          <tbody>
            {fixedValues.map((f) => (
              <tr key={f.name}>
                <td>{f.name}</td>
                <td>
                  <code>{f.value}</code>
                </td>
                <td>
                  <code>{f.where}</code>
                </td>
                <td className="pi-muted">{f.why}</td>
                <td className="pi-muted">{f.revisit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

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
