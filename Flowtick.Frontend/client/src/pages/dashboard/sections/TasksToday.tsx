import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { MyTask } from '../../../api/myTasks'
import { useShell } from '../../../components/shell/shellContext'
import { Card } from '../../../components/ui/Card'
import { Count } from '../../../components/ui/Pill'
import { ProjectKey } from '../../../components/ui/ProjectKey'
import { useSetTaskStatus } from '../../../hooks/useSetTaskStatus'
import { cx } from '../../../lib/format'
import { DONE_STATUS_ID, IN_PROGRESS_STATUS_ID } from '../../../lib/taskMeta'
import { paths } from '../../../routes/paths'
import { taskHref, type MyWork } from '../useDashboardData'

const MAX_ROWS = 8

// "What I am working on": my In progress tasks with a done toggle (it saves the status at once). A task ticked here
// stays in the list, crossed out, until the page is left, so a mis-click can be undone.
export function TasksToday({ work }: { work: MyWork }) {
  const { projects } = useShell()
  const setStatus = useSetTaskStatus()
  const [tickedIds, setTickedIds] = useState<number[]>([])
  const rows: MyTask[] = [...work.inProgress, ...work.all.filter((t) => tickedIds.includes(t.id) && t.statusId === DONE_STATUS_ID)].sort((a, b) =>
    a.code.localeCompare(b.code, undefined, { numeric: true }),
  )
  const keyOf = (t: MyTask) => projects.find((p) => p.id === t.projectId)?.key || t.projectName

  function toggle(t: MyTask) {
    const done = t.statusId === DONE_STATUS_ID
    setTickedIds((prev) => (prev.includes(t.id) ? prev : [...prev, t.id]))
    setStatus(t, done ? IN_PROGRESS_STATUS_ID : DONE_STATUS_ID)
  }

  return (
    <Card
      id="dash-today"
      title={
        <>
          In progress <Count>{work.inProgress.length}</Count>
        </>
      }
      actions={<Link to={paths.myTasks}>View all</Link>}
    >
      {work.status !== 'ready' ? (
        <p className="dash-empty-text">{work.status === 'loading' ? 'Loading…' : 'Your tasks could not be loaded.'}</p>
      ) : rows.length === 0 ? (
        <p className="dash-empty-text">Nothing in progress. Pick something from your To Do list to get started.</p>
      ) : (
        <table className="ui-table">
          <thead>
            <tr>
              <th scope="col" className="dash-table__check">
                <span className="visually-hidden">Done</span>
              </th>
              <th scope="col">Task</th>
              <th scope="col" className="dash-table__project">
                Project
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, MAX_ROWS).map((t) => {
              const done = t.statusId === DONE_STATUS_ID
              return (
                <tr key={t.id} className={cx(done && 'is-done')}>
                  <td className="dash-table__check">
                    <label className="dash-task__label">
                      <input type="checkbox" className="dash-task__check" checked={done} onChange={() => toggle(t)} aria-label={done ? `Move "${t.title}" back to In progress` : `Mark "${t.title}" as done`} />
                      <span className="dash-task__box" aria-hidden="true">
                        <i className="bi bi-check2" />
                      </span>
                    </label>
                  </td>
                  <td className="dash-table__task">
                    <Link to={taskHref(t)} className="dash-task__link">
                      <span className="dash-attn__ref">{t.code}</span> {t.title}
                    </Link>
                  </td>
                  <td className="dash-table__project">
                    <ProjectKey projectKey={keyOf(t)} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
      {rows.length > MAX_ROWS && <p className="dash-empty-text">And {rows.length - MAX_ROWS} more in My tasks.</p>}
    </Card>
  )
}
