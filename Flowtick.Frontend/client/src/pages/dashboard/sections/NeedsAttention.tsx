import { Link } from 'react-router-dom'
import { Avatar } from '../../../components/ui/Avatar'
import { Card } from '../../../components/ui/Card'
import { InertLink } from '../../../components/ui/InertLink'
import { Count } from '../../../components/ui/Pill'
import { ProjectKey } from '../../../components/ui/ProjectKey'
import { cx } from '../../../lib/format'
import { needsAttention, type AttentionKind } from '../dashboardData'

const kindMeta: Record<AttentionKind, { icon: string; label: string }> = {
  overdue: { icon: 'bi-clock-history', label: 'Overdue' },
  blocked: { icon: 'bi-slash-circle', label: 'Blocked' },
  'at-risk': { icon: 'bi-exclamation-triangle', label: 'At risk' },
}

// What a manager checks first: work that is late, blocked or at risk, across all projects.
export function NeedsAttention() {
  return (
    <Card
      id="dash-attention"
      title={
        <>
          Needs attention <Count alert>{needsAttention.length}</Count>
        </>
      }
      actions={<InertLink>View all</InertLink>}
    >
      <ul className="dash-attention__list">
        {needsAttention.map((item) => {
          const meta = kindMeta[item.kind]
          return (
            <li key={item.id}>
              <Link to={item.to} className="dash-attn">
                <span className={cx('dash-attn__icon', `is-${item.kind}`)} aria-hidden="true">
                  <i className={cx('bi', meta.icon)} />
                </span>
                <span className="dash-attn__main">
                  <span className="dash-attn__title">{item.title}</span>
                  <span className="dash-attn__meta">
                    <span className="dash-attn__ref">{item.ref}</span>
                    <ProjectKey projectKey={item.project} />
                    <span className={cx('dash-attn__detail', `is-${item.kind}`)}>
                      <span className="visually-hidden">{meta.label}: </span>
                      {item.detail}
                    </span>
                  </span>
                </span>
                <Avatar initials={item.owner.initials} color={item.owner.color} size={24} />
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
