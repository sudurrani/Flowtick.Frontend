import { useState } from 'react'
import { useShell } from '../../../components/shell/shellContext'
import { cx } from '../../../lib/format'
import { useActiveSprints, type MyWork } from '../useDashboardData'

const dateFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

function greeting(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

// Quiet welcome header: a white card with a teal accent. Figures are the signed-in person's assigned tasks.
export function HeroBanner({ work }: { work: MyWork }) {
  const { user, projects } = useShell()
  const { sprints } = useActiveSprints()
  // Read the clock once on mount, not on every render.
  const [now] = useState(() => new Date())
  const firstName = user.name.split(' ')[0]
  const open = work.todo.length + work.inProgress.length + work.inReview.length
  const assigned = open + work.done.length
  const progress = assigned === 0 ? 0 : Math.round((work.done.length * 100) / assigned)
  const ready = work.status === 'ready'

  return (
    <section className="dash-welcome" aria-label="Welcome">
      <div className="min-w-0">
        <div className="dash-welcome__eyebrow">{dateFormat.format(now)}</div>
        <h1 className="dash-welcome__name">
          {greeting(now.getHours())}, {firstName}
        </h1>
        <p className="dash-welcome__sub">
          {!ready ? (
            'Loading your work…'
          ) : open === 0 ? (
            'Nothing open is assigned to you right now.'
          ) : (
            <>
              You have <strong>{plural(open, 'open task', 'open tasks')}</strong> across {plural(new Set([...work.todo, ...work.inProgress, ...work.inReview].map((t) => t.projectId)).size, 'project', 'projects')}.
            </>
          )}
        </p>
      </div>

      <div className="dash-welcome__side">
        {ready && (
          <div className="dash-chips">
            <span className="dash-chip">
              <i className="bi bi-play-circle" aria-hidden="true" />
              {work.inProgress.length} in progress
            </span>
            <span className={cx('dash-chip', work.toReview.length > 0 && 'is-bad')}>
              <i className="bi bi-eye" aria-hidden="true" />
              {plural(work.toReview.length, 'review', 'reviews')} waiting for you
            </span>
            <span className={cx('dash-chip', 'is-good')}>
              <i className="bi bi-check2-circle" aria-hidden="true" />
              {work.done.length} done
            </span>
          </div>
        )}

        <dl className="dash-welcome__stats">
          <div>
            <dd>{sprints.length}</dd>
            <dt>Active sprints</dt>
          </div>
          <div>
            <dd>{projects.length}</dd>
            <dt>Projects</dt>
          </div>
          <div>
            <dd>{ready ? `${progress}%` : '–'}</dd>
            <dt>My progress</dt>
          </div>
        </dl>
      </div>
    </section>
  )
}
