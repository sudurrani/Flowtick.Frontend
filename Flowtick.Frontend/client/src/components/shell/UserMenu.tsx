import { Dropdown } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../../lib/auth'
import { mockUserStats } from '../../lib/mockShell'
import { paths } from '../../routes/paths'
import { Avatar } from '../ui/Avatar'
import { useShell } from './shellContext'

interface UserMenuProps {
  /** `avatar` is the header button; `card` is the sidebar footer. */
  variant: 'avatar' | 'card'
  /** Sidebar is in its icon-only state, so the card shows only the avatar. */
  compact?: boolean
  onNavigate?: () => void
}

export function UserMenu({ variant, compact = false, onNavigate }: UserMenuProps) {
  const { user } = useShell()
  const navigate = useNavigate()
  const isCard = variant === 'card'

  // TODO (Step 4): real counts from the API.
  const stats = mockUserStats

  function signOut() {
    // TODO (Step 4): also reset any cached user/project data.
    clearToken()
    navigate(paths.login)
  }

  return (
    // No `align` prop: react-bootstrap only uses its positioning engine (popper) when `align`
    // is unset, and we need popper's fixed strategy so the sidebar's overflow can't clip the menu.
    <Dropdown drop={isCard ? 'up' : 'down'} className="ft-user">
      <Dropdown.Toggle
        as="button"
        type="button"
        bsPrefix={isCard ? 'ft-user__card' : 'ft-user__avatar-btn'}
        aria-label={`Account menu for ${user.name}`}
      >
        <Avatar name={user.name} color="var(--ft-primary)" size={isCard ? 32 : 28} />
        {isCard && !compact && (
          <>
            <span className="ft-user__text">
              <span className="ft-user__name">{user.name}</span>
              <span className="ft-user__email">{user.email}</span>
            </span>
            <i className="bi bi-chevron-expand ft-user__chev" aria-hidden="true" />
          </>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} className="ft-user__menu">
        <div className="ft-user__head">
          <Avatar name={user.name} color="var(--ft-primary)" size={40} />
          <div className="ft-user__head-text">
            <div className="ft-user__head-name">{user.name}</div>
            <div className="ft-user__head-title">{user.title}</div>
            <div className="ft-user__head-email">{user.email}</div>
          </div>
        </div>

        <dl className="ft-user__stats" aria-label="Your work at a glance">
          <div>
            <dd>{stats.myTasks}</dd>
            <dt>My tasks</dt>
          </div>
          <div>
            <dd>{stats.inReview}</dd>
            <dt>In review</dt>
          </div>
          <div className={stats.overdue > 0 ? 'is-alert' : undefined}>
            <dd>{stats.overdue}</dd>
            <dt>Overdue</dt>
          </div>
        </dl>

        <div className="ft-user__items">
          <Dropdown.Item as={Link} to={paths.profile} onClick={onNavigate}>
            <i className="bi bi-person-circle" aria-hidden="true" /> My Profile
          </Dropdown.Item>
          {/* No pages yet: shown as "Soon" like the sidebar. Link them as the pages are built. */}
          <Dropdown.Item as={Link} to={paths.myTasks} onClick={onNavigate}>
            <i className="bi bi-check2-square" aria-hidden="true" /> My Tasks
          </Dropdown.Item>
          <Dropdown.Item as="button" type="button" className="ft-user__soon" aria-disabled="true" onClick={(e) => e.preventDefault()}>
            <i className="bi bi-bell" aria-hidden="true" /> Notifications
            <span className="ft-soon">Soon</span>
          </Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item as="button" type="button" className="ft-user__soon" aria-disabled="true" onClick={(e) => e.preventDefault()}>
            <i className="bi bi-gear" aria-hidden="true" /> Settings
            <span className="ft-soon">Soon</span>
          </Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item as="button" type="button" className="ft-user__signout" onClick={signOut}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" /> Sign out
          </Dropdown.Item>
        </div>
      </Dropdown.Menu>
    </Dropdown>
  )
}
