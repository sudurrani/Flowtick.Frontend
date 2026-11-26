import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearToken } from '../lib/auth'
import { paths } from '../routes/paths'

interface SignOutOptions {
  /** Page to come back to after signing in again (sent as ?redirect=). */
  returnTo?: string
  /** Keep saved view settings: used when a session expired and the same person is signing back in. */
  keepUserData?: boolean
}

/**
 * Ends the session in every tab and goes to Sign in. The SessionProvider empties the data cache when the
 * token goes, so the next person never sees this one's projects.
 */
export function useSignOut() {
  const navigate = useNavigate()
  return useCallback(
    ({ returnTo, keepUserData = false }: SignOutOptions = {}) => {
      clearToken({ keepUserData })
      navigate(returnTo ? `${paths.login}?redirect=${encodeURIComponent(returnTo)}` : paths.login, { replace: true })
    },
    [navigate],
  )
}
