import { useState } from 'react'
import { useShell } from '../../../components/shell/shellContext'
import { cx } from '../../../lib/format'
import { heroSummary } from '../dashboardData'

const dateFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

// Quiet welcome header: a white card with a teal accent, replacing the legacy gradient banner.
export function HeroBanner() {
  const { user, projects } = useShell()
  const s = heroSummary
  // Read the clock once on mount, not on every render.
  const [now] = useState(() => new Date())
  const firstName = user.name.split(' ')[0]

  return (
    <section className="dash-welcome" aria-label="Welcome">
      <div className="min-w-0">
        <div className="dash-welcome__eyebrow">{dateFormat.format(now)}</div>
        <h1 className="dash-welcome__name">
          {greeting(now.getHours())}, {firstName}
        </h1>
        <p className="dash-welcome__sub">
          You have <strong>{s.dueToday} tasks due today</strong> across {s.activeSprints} active sprints.
        </p>
      </div>

      <div className="dash-welcome__side">
        <div className="dash-chips">
          <span className={cx('dash-chip', 'is-good')}>
            <i className="bi bi-check2-circle" aria-hidden="true" />
            {s.doneToday} done today
          </span>
          <span className={cx('dash-chip', 'is-bad')}>
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            {s.overdue} overdue
          </span>
          <span className="dash-chip">
            <i className="bi bi-clock" aria-hidden="true" />
            Sprint ends in {s.sprintEndsInDays}d
          </span>
        </div>

        <dl className="dash-welcome__stats">
          <div>
            <dd>
              {s.sprints.value}
              <span className="dash-welcome__trend">
                <i className="bi bi-arrow-up" aria-hidden="true" />
                {s.sprints.trend}
              </span>
            </dd>
            <dt>Sprints</dt>
          </div>
          <div>
            <dd>{projects.length}</dd>
            <dt>Projects</dt>
          </div>
          <div>
            <dd>
              {s.progress.value}
              <span className="dash-welcome__trend">
                <i className="bi bi-arrow-up" aria-hidden="true" />
                {s.progress.trend}
              </span>
            </dd>
            <dt>Progress</dt>
          </div>
        </dl>
      </div>
    </section>
  )
}
