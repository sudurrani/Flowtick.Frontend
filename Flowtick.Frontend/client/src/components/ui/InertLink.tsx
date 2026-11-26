import type { ReactNode } from 'react'

// A "View all" style text link for a page that does not exist yet. Kept visible as in the legacy
// app, but marked as not available so it is not announced as a working control.
// TODO: replace each use with a real <Link> once its target page exists.
export function InertLink({ children }: { children: ReactNode }) {
  return (
    <button type="button" className="ui-link" aria-disabled="true">
      {children}
    </button>
  )
}
