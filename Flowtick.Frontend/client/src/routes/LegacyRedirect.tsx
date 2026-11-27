import { Navigate, useLocation } from 'react-router-dom'

// Sends an address from the legacy MVC app to its new route, keeping the query string. Emails the gateway
// already sends (e.g. the reset link /Password/Reset?email=&code=) keep working once this app replaces the
// legacy one, with no backend change. Route matching is case-insensitive, so /password/reset works too.
export function LegacyRedirect({ to }: { to: string }) {
  const { search, hash } = useLocation()
  return <Navigate to={to + search + hash} replace />
}
