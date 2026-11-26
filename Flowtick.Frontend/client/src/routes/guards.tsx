import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { useSession } from '../components/auth/sessionContext'
import { features } from '../lib/env'
import { safeRedirect } from '../lib/redirect'
import { paths } from './paths'

// Every page inside the app shell needs a session. A signed-out visitor goes to Sign in and comes back to
// the page they asked for (?redirect=). An expired token does not redirect here: the "Session expired"
// prompt lets the person choose, so unsaved work on the page is not thrown away.
// Development can switch this off (VITE_REQUIRE_AUTH=false) while pages run on sample data.
export function RequireAuth() {
  const { ready, user } = useSession()
  const location = useLocation()
  if (!features.requireAuth) return <Outlet />
  // A new tab asks the open tabs for their session first (a fraction of a second).
  if (!ready) return null
  if (!user) {
    const target = location.pathname + location.search + location.hash
    return <Navigate to={`${paths.login}?redirect=${encodeURIComponent(target)}`} replace />
  }
  return <Outlet />
}

// Sign in is pointless for someone who is already signed in: send them on to where they were going.
export function RedirectIfSignedIn({ children }: { children: ReactNode }) {
  const { user, expired } = useSession()
  const [params] = useSearchParams()
  if (features.requireAuth && user && !expired) {
    return <Navigate to={safeRedirect(params.get('redirect')) ?? paths.dashboard} replace />
  }
  return children
}
