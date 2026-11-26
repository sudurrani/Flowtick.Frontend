import type { ReactNode } from 'react'
import { cx } from '../../lib/format'

export type PillTone = 'high' | 'med' | 'low' | 'good' | 'bad' | 'brand' | 'neutral'

// Small rounded label: priority, status or a short tag. Colour carries meaning (red = high or
// bad, amber = medium, green = good, grey = low or neutral, teal = brand).
export function Pill({ tone = 'neutral', children }: { tone?: PillTone; children: ReactNode }) {
  return <span className={cx('ui-pill', `ui-pill--${tone}`)}>{children}</span>
}

// A number next to a heading ("3 left", "4"). `alert` is red for things that need action.
export function Count({ children, alert = false }: { children: ReactNode; alert?: boolean }) {
  return <span className={cx('ui-count', alert && 'ui-count--alert')}>{children}</span>
}
