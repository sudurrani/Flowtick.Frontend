import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { setUnauthorizedHandler } from '../../lib/api'
import { getToken, isAuthReady, subscribeAuth } from '../../lib/auth'
import { isExpired, readSession } from '../../lib/jwt'
import { queryClient } from '../../lib/queryClient'
import { SessionContext, type SessionApi } from './sessionContext'

// Browsers cap setTimeout at about 24.8 days; longer waits are done in steps.
const MAX_TIMER_MS = 2_147_483_647

// Turns the token store (lib/auth.ts) into React state: who is signed in, whether the token has expired,
// and whether the "Session expired" prompt should show. It also empties the data cache whenever the
// session ends or a different person signs in, so nobody ever sees someone else's projects.
export function SessionProvider({ children }: { children: ReactNode }) {
  const token = useSyncExternalStore(subscribeAuth, getToken)
  const ready = useSyncExternalStore(subscribeAuth, isAuthReady)
  const user = useMemo(() => readSession(token), [token])

  const [expired, setExpired] = useState(() => !!user && isExpired(user))
  const [promptOpen, setPromptOpen] = useState(false)

  // A new token starts a fresh session: clear the expiry flag and the prompt. (State adjusted during
  // render, the React way to reset state when a value changes.)
  const [seenToken, setSeenToken] = useState(token)
  if (seenToken !== token) {
    setSeenToken(token)
    setExpired(!!user && isExpired(user))
    setPromptOpen(false)
  }

  // Empty the server-data cache when the session ends or the person changes.
  const lastUserId = useRef(user?.id ?? null)
  useEffect(() => {
    const id = user?.id ?? null
    if (id !== lastUserId.current) queryClient.clear()
    lastUserId.current = id
  }, [user])

  // Expiry: a timer for the exact moment, plus a re-check when the tab comes back into view, because
  // timers are paused while a laptop sleeps and slowed down in background tabs.
  useEffect(() => {
    const expiresAt = user?.expiresAt
    if (!expiresAt) return
    let timer: number | undefined
    const check = () => {
      const left = expiresAt - Date.now()
      if (left <= 0) {
        setExpired(true)
        setPromptOpen(true)
        return
      }
      timer = window.setTimeout(check, Math.min(left, MAX_TIMER_MS))
    }
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      window.clearTimeout(timer)
      check()
    }
    check()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [user])

  // The server refused the token (401 on a call that sent it).
  useEffect(() => {
    setUnauthorizedHandler(() => setPromptOpen(true))
    return () => setUnauthorizedHandler(null)
  }, [])

  const closePrompt = useCallback(() => setPromptOpen(false), [])

  const value = useMemo<SessionApi>(
    () => ({ ready, user, expired, promptOpen, closePrompt }),
    [ready, user, expired, promptOpen, closePrompt],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
