import { cx } from '../../../lib/format'
import type { MyWork } from '../useDashboardData'

// The signed-in person's assigned tasks by status. No trends or sparklines: the gateway keeps no history to draw them from.
export function MetricCards({ work }: { work: MyWork }) {
  const ready = work.status === 'ready'
  const cards = [
    { id: 'todo', label: 'To Do', icon: 'bi-circle', value: work.todo.length },
    { id: 'progress', label: 'In progress', icon: 'bi-play-circle', value: work.inProgress.length },
    { id: 'review', label: 'In review', icon: 'bi-eye', value: work.inReview.length },
    { id: 'done', label: 'Done', icon: 'bi-check-circle', value: work.done.length },
  ]
  return (
    <section className="dash-metrics" aria-label="My tasks by status">
      {cards.map((m) => (
        <article key={m.id} className="ui-card dash-metric">
          <div className="dash-metric__head">
            <span className="dash-metric__label">
              <i className={cx('bi', m.icon)} aria-hidden="true" />
              {m.label}
            </span>
          </div>
          <div className="dash-metric__body">
            <div className="dash-metric__value">{ready ? m.value : '–'}</div>
          </div>
          <div className="dash-metric__caption">assigned to you</div>
        </article>
      ))}
    </section>
  )
}
