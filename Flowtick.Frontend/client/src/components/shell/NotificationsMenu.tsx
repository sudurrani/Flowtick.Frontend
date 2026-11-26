import { Dropdown } from 'react-bootstrap'
import { cx } from '../../lib/format'
import { mockNotifications } from '../../lib/mockShell'

// TODO (Step 4): load notifications from the API; "Mark all as read" needs an endpoint.
export function NotificationsMenu() {
  const unread = mockNotifications.filter((n) => n.unread).length

  return (
    <Dropdown>
      <Dropdown.Toggle
        as="button"
        type="button"
        bsPrefix="ft-iconbtn"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
      >
        <i className="bi bi-bell" aria-hidden="true" />
        {unread > 0 && <span className="ft-iconbtn__dot" aria-hidden="true" />}
      </Dropdown.Toggle>

      <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} className="ft-notif">
        <div className="ft-notif__head">
          <strong>Notifications</strong>
          <span className="text-secondary">{unread} unread</span>
        </div>
        <ul className="ft-notif__list">
          {mockNotifications.map((n) => (
            <li key={n.id} className={cx('ft-notif__item', n.unread && 'is-unread')}>
              <span className="ft-notif__marker" aria-hidden="true" />
              <div className="min-w-0">
                <div className="ft-notif__title">{n.title}</div>
                <div className="ft-notif__detail">{n.detail}</div>
                <div className="ft-notif__time">{n.time}</div>
              </div>
            </li>
          ))}
        </ul>
      </Dropdown.Menu>
    </Dropdown>
  )
}
