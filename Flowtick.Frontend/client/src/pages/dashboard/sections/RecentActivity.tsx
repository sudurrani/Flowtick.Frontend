import { Avatar } from '../../../components/ui/Avatar'
import { Card } from '../../../components/ui/Card'
import { InertLink } from '../../../components/ui/InertLink'
import { activity } from '../dashboardData'

export function RecentActivity() {
  return (
    <Card id="dash-activity" title="Recent activity" actions={<InertLink>View all</InertLink>}>
      {/* TODO (Step 4): needs an activity-feed endpoint and a page for "View all". */}
      <ul className="dash-list">
        {activity.map((a) => (
          <li key={a.id} className="dash-act">
            <Avatar initials={a.initials} color={a.color} size={24} />
            <div className="min-w-0">
              <div className="dash-act__text">
                <strong>{a.actor}</strong> {a.verb} <span className="dash-act__target">{a.target}</span>
                {a.tail ? ` ${a.tail}` : ''}
              </div>
              <div className="dash-act__time">{a.time}</div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}
