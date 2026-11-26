import { useMemo } from 'react'
import { cx } from '../../lib/format'
import { sanitizeHtml, toHtml } from '../../lib/richText'
import './rich-text.css'

// Read-only rich text (a description or a comment). The HTML is cleaned first: only formatting
// tags and safe links and images survive, so pasted or stored markup cannot run anything.
export function RichHtml({ html, className }: { html: string; className?: string }) {
  const clean = useMemo(() => sanitizeHtml(toHtml(html)), [html])
  return <div className={cx('rt', className)} dangerouslySetInnerHTML={{ __html: clean }} />
}
