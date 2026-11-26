import { parseApiError } from '../../lib/apiError'

// The three states every data screen needs besides "has data". Use inside a page or a Card.

export function LoadingPanel({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="ui-state" role="status">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorPanel({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="ui-state ui-state--error" role="alert">
      <i className="bi bi-exclamation-triangle" aria-hidden="true" />
      <span>{parseApiError(error).message}</span>
      {onRetry && (
        <button type="button" className="ui-action" onClick={onRetry}>
          <i className="bi bi-arrow-clockwise" aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  )
}

export function EmptyPanel({ icon = 'bi-inbox', children }: { icon?: string; children: string }) {
  return (
    <div className="ui-state">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}
