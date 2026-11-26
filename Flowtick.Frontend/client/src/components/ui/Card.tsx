import type { ReactNode } from 'react'
import { cx } from '../../lib/format'

interface CardProps {
  /** Used for the heading id and to label the section for screen readers. */
  id: string
  title: ReactNode
  /** Controls on the right of the header (links, tabs, buttons). */
  actions?: ReactNode
  className?: string
  children: ReactNode
}

// The standard panel: white box, header with the title on the left, controls on the right and a
// divider underneath. Every page uses this so card headers always line up.
export function Card({ id, title, actions, className, children }: CardProps) {
  const titleId = `${id}-title`
  return (
    <section className={cx('ui-card', className)} aria-labelledby={titleId}>
      <div className="ui-card__head">
        <h2 className="ui-card__title" id={titleId}>
          {title}
        </h2>
        {actions && <div className="ui-card__actions">{actions}</div>}
      </div>
      {children}
    </section>
  )
}
