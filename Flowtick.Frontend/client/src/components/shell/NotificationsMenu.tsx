import { Dropdown } from 'react-bootstrap'

// The bell stays where people expect it (the legacy header had one), but the gateway has no notifications endpoint,
// so the menu says so instead of showing sample alerts. When an endpoint exists: list, unread dot, "Mark all as read".
export function NotificationsMenu() {
  return (
    <Dropdown>
      <Dropdown.Toggle as="button" type="button" bsPrefix="ft-iconbtn" aria-label="Notifications">
        <i className="bi bi-bell" aria-hidden="true" />
      </Dropdown.Toggle>

      <Dropdown.Menu popperConfig={{ strategy: 'fixed' }} className="ft-notif">
        <div className="ft-notif__head">
          <strong>Notifications</strong>
          <span className="ft-soon">Soon</span>
        </div>
        <div className="ft-notif__empty">
          <i className="bi bi-bell-slash" aria-hidden="true" />
          <p>Notifications are not available yet. Changes to your tasks show in each task&apos;s Activity.</p>
        </div>
      </Dropdown.Menu>
    </Dropdown>
  )
}
