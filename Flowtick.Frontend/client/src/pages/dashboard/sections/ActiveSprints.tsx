import { Card } from '../../../components/ui/Card'
import { InertLink } from '../../../components/ui/InertLink'
import { sprints } from '../dashboardData'

export function ActiveSprints() {
  return (
    <Card id="dash-sprints" title="Active sprints" actions={<InertLink>All</InertLink>}>
      {/* TODO (Step 4): needs a sprints endpoint and a page for "All". */}
      <ul className="dash-list">
        {sprints.map((s) => (
          <li key={s.id} className="dash-sprint">
            <span className="dash-sprint__dot" aria-hidden="true" />
            <div className="min-w-0 flex-grow-1">
              <div className="dash-sprint__name">{s.name}</div>
              <div className="dash-sprint__project">{s.project}</div>
            </div>
            <div
              className="dash-sprint__bar"
              role="progressbar"
              aria-label={`${s.name} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={s.progress}
            >
              <div style={{ width: `${s.progress}%` }} />
            </div>
            <span className="dash-sprint__pct">{s.progress}%</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
