import { Link } from 'react-router-dom'
import type { MyTask } from '../../../api/myTasks'
import { useShell } from '../../../components/shell/shellContext'
import { Avatar } from '../../../components/ui/Avatar'
import { Card } from '../../../components/ui/Card'
import { Count } from '../../../components/ui/Pill'
import { ProjectKey } from '../../../components/ui/ProjectKey'
import { cx } from '../../../lib/format'
import { paths } from '../../../routes/paths'
import { taskHref, type MyWork } from '../useDashboardData'

const MAX_ROWS = 6

interface Item {
  task: MyTask
  /** CSS tone of the row (reuses the design's amber and red styles). */
  tone: 'at-risk' | 'blocked'
  icon: string
  label: string
  detail: string
}

// What needs the signed-in person first: tasks waiting for their review, then tasks they reported that nobody is
// assigned to. (The gateway has no due dates, so "overdue" cannot be shown.)
export function NeedsAttention({ work }: { work: MyWork }) {
  const { projects } = useShell()
  const items: Item[] = [
    ...work.toReview.map((task): Item => ({ task, tone: 'at-risk', icon: 'bi-eye', label: 'Review', detail: 'Waiting for your review' })),
    ...work.unassignedReported.map((task): Item => ({ task, tone: 'blocked', icon: 'bi-person-dash', label: 'Unassigned', detail: 'Nobody is assigned' })),
  ]
  const keyOf = (t: MyTask) => projects.find((p) => p.id === t.projectId)?.key || t.projectName

  return (
    <Card
      id="dash-attention"
      title={
        <>
          Needs attention {items.length > 0 && <Count alert>{items.length}</Count>}
        </>
      }
      actions={<Link to={paths.myTasks}>My tasks</Link>}
    >
      {work.status === 'loading' ? (
        <p className="dash-empty-text">Loading…</p>
      ) : work.status === 'error' ? (
        <p className="dash-empty-text">
          Your tasks could not be loaded.{' '}
          <button type="button" className="btn btn-link btn-sm p-0 align-baseline" onClick={work.retry}>
            Try again
          </button>
        </p>
      ) : items.length === 0 ? (
        <p className="dash-empty-text">Nothing needs you right now: no reviews waiting and nothing you reported is unassigned.</p>
      ) : (
        <ul className="dash-attention__list">
          {items.slice(0, MAX_ROWS).map((item) => (
            <li key={`${item.tone}-${item.task.id}`}>
              <Link to={taskHref(item.task)} className="dash-attn">
                <span className={cx('dash-attn__icon', `is-${item.tone}`)} aria-hidden="true">
                  <i className={cx('bi', item.icon)} />
                </span>
                <span className="dash-attn__main">
                  <span className="dash-attn__title">{item.task.title}</span>
                  <span className="dash-attn__meta">
                    <span className="dash-attn__ref">{item.task.code}</span>
                    <ProjectKey projectKey={keyOf(item.task)} />
                    <span className={cx('dash-attn__detail', `is-${item.tone}`)}>
                      <span className="visually-hidden">{item.label}: </span>
                      {item.detail}
                    </span>
                  </span>
                </span>
                {item.task.assigneeName ? (
                  <Avatar name={item.task.assigneeName} size={24} title={item.task.assigneeName} />
                ) : (
                  <Avatar initials="?" color="#94a3b8" size={24} title="Unassigned" />
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {items.length > MAX_ROWS && <p className="dash-empty-text">And {items.length - MAX_ROWS} more in My tasks.</p>}
    </Card>
  )
}
