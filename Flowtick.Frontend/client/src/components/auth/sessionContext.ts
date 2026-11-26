import { createContext, useContext } from 'react'
import type { SessionUser } from '../../lib/jwt'

export interface SessionApi {
  /** False only for a moment in a new tab, while it asks the other tabs for a session. */
  ready: boolean
  /** The signed-in person from the token's claims, or null when signed out. */
  user: SessionUser | null
  /** The token has passed its expiry time (it is kept until the person chooses what to do). */
  expired: boolean
  /** The "Session expired" prompt is open (token expiry or a 401 from the server). */
  promptOpen: boolean
  closePrompt: () => void
}

export const SessionContext = createContext<SessionApi | null>(null)

/** The current session. Use inside <SessionProvider> (App.tsx wraps the whole app). */
export function useSession(): SessionApi {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>')
  return ctx
}
