import { Link } from 'react-router-dom'
import { Card } from '../../../components/ui/Card'
import { paths } from '../../../routes/paths'
import { useActiveSprints } from '../useDashboardData'

const dayMs = 24 * 60 * 60 * 1000

function daysLeft(endDate: string): string {
  if (!endDate) return ''
  const [y, m, d] = endDate.split('-').map(Number)
  const end = new Date(y, m - 1, d).getTime()
  const today = new Date()
  const diff = Math.round((end - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / dayMs)
  if (diff < 0) return `ended ${-diff}d ago`
  return diff === 0 ? 'ends today' : `${diff}d left`
}

// Active sprints of the projects with a Scrum board; progress is done tasks out of all tasks in the sprint.
export function ActiveSprints() {
  const { sprints, loading, failed } = useActiveSprints()

  return (
    <Card id="dash-sprints" title="Active sprints">
      {sprints.length === 0 ? (
        <p className="dash-empty-text">{loading ? 'Loading…' : failed ? 'Sprints could not be loaded.' : 'No sprint is running in your projects.'}</p>
      ) : (
        <ul className="dash-list">
          {sprints.map((s) => {
            const pct = s.total === 0 ? 0 : Math.round((s.done * 100) / s.total)
            return (
              <li key={`${s.project.id}-${s.id}`}>
                <Link to={paths.backlog(s.project.id)} className="dash-sprint">
                  <span className="dash-sprint__dot" aria-hidden="true" />
                  <div className="min-w-0 flex-grow-1">
                    <div className="dash-sprint__name">{s.name}</div>
                    <div className="dash-sprint__project">
                      {s.project.name} · {s.done}/{s.total} done{daysLeft(s.endDate) && ` · ${daysLeft(s.endDate)}`}
                    </div>
                  </div>
                  <div className="dash-sprint__bar" role="progressbar" aria-label={`${s.name} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                    <div style={{ width: `${pct}%` }} />
                  </div>
                  <span className="dash-sprint__pct">{pct}%</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
