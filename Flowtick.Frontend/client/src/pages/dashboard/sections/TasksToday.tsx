import { useState } from 'react'
import { Card } from '../../../components/ui/Card'
import { InertLink } from '../../../components/ui/InertLink'
import { Count, Pill, type PillTone } from '../../../components/ui/Pill'
import { ProjectKey } from '../../../components/ui/ProjectKey'
import { cx } from '../../../lib/format'
import { tasksToday, type TodayTask } from '../dashboardData'

const priorityTone: Record<TodayTask['priority'], PillTone> = {
  High: 'high',
  Med: 'med',
  Low: 'low',
}

// Compact table of today's work: done toggle, task, project, due time, priority.
export function TasksToday() {
  // Local only for the design pass. TODO (Step 4): PATCH the task status through the API.
  const [tasks, setTasks] = useState(tasksToday)
  const remaining = tasks.filter((t) => !t.done).length

  function toggle(id: number) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  return (
    <Card
      id="dash-today"
      title={
        <>
          My tasks today <Count>{remaining} left</Count>
        </>
      }
      actions={<InertLink>View all</InertLink>}
    >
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
            <th scope="col" className="dash-table__due">
              Due
            </th>
            <th scope="col">Priority</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} className={cx(t.done && 'is-done')}>
              <td className="dash-table__check">
                <label className="dash-task__label">
                  <input
                    type="checkbox"
                    className="dash-task__check"
                    checked={t.done}
                    onChange={() => toggle(t.id)}
                    aria-label={`Mark "${t.title}" as done`}
                  />
                  <span className="dash-task__box" aria-hidden="true">
                    <i className="bi bi-check2" />
                  </span>
                </label>
              </td>
              <td className="dash-table__task">{t.title}</td>
              <td className="dash-table__project">
                <ProjectKey projectKey={t.project} />
              </td>
              <td className="dash-table__due">{t.due}</td>
              <td>
                <Pill tone={priorityTone[t.priority]}>{t.priority}</Pill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
