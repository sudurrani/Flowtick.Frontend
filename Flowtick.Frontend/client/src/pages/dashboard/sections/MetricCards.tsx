import { cx } from '../../../lib/format'
import { metrics } from '../dashboardData'
import { Sparkline } from './Sparkline'

export function MetricCards({ rangeDays }: { rangeDays: number }) {
  return (
    <section className="dash-metrics" aria-label="Key numbers">
      {metrics.map((m) => (
        <article key={m.id} className="ui-card dash-metric">
          <div className="dash-metric__head">
            <span className="dash-metric__label">
              <i className={cx('bi', m.icon)} aria-hidden="true" />
              {m.label}
            </span>
            {/* Colour is reserved for meaning: green when the change is good, red when it is not. */}
            <span className={cx('dash-trend', m.trend.good ? 'is-good' : 'is-bad')}>
              <i className={cx('bi', m.trend.direction === 'up' ? 'bi-arrow-up' : 'bi-arrow-down')} aria-hidden="true" />
              <span className="visually-hidden">{m.trend.direction === 'up' ? 'Up' : 'Down'} </span>
              {m.trend.text}
            </span>
          </div>
          <div className="dash-metric__body">
            <div className="dash-metric__value">{m.value}</div>
            <Sparkline values={m.spark} className="dash-metric__spark" />
          </div>
          <div className="dash-metric__caption">vs previous {rangeDays} days</div>
        </article>
      ))}
    </section>
  )
}
