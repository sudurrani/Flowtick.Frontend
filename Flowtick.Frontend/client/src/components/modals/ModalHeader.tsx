import { Modal } from 'react-bootstrap'
import { cx } from '../../lib/format'

interface ModalHeaderProps {
  icon: string
  title: string
  subtitle?: string
  /** Colour of the icon tile: brand teal by default, amber for warnings, red for errors. */
  tone?: 'default' | 'warning' | 'danger'
  /** Id for the title, so the dialog can point aria-labelledby at it. */
  titleId?: string
}

// Shared header: icon tile, title, subtitle and a close button (closeButton wires Esc/aria).
export function ModalHeader({ icon, title, subtitle, tone = 'default', titleId }: ModalHeaderProps) {
  return (
    <Modal.Header closeButton className="ft-modal__head">
      <span className={cx('ft-modal__icon', tone !== 'default' && `ft-modal__icon--${tone}`)} aria-hidden="true">
        <i className={`bi ${icon}`} />
      </span>
      <div className="min-w-0">
        <Modal.Title as="h2" id={titleId} className="ft-modal__title">
          {title}
        </Modal.Title>
        {subtitle && <div className="ft-modal__subtitle">{subtitle}</div>}
      </div>
    </Modal.Header>
  )
}
