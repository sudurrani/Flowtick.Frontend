import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { emptySignUpState, SIGNUP_PATHS, type SignUpInvite, type SignUpState } from '../../../types/signup'
import { SignUpContext, type SignUpContextValue } from './signUpContext'

const STORAGE_KEY = 'flowtick.signup'

// Only the non-sensitive progress of the wizard (and the short-lived email code) is stored, so a refresh keeps
// the step. The password lives in memory only.
function load(): SignUpState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? { ...emptySignUpState, ...(JSON.parse(raw) as Partial<SignUpState>) } : emptySignUpState
  } catch {
    return emptySignUpState
  }
}

function save(state: SignUpState | null) {
  try {
    if (state) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    else sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    /* storage unavailable: the wizard still works, it just won't survive a refresh */
  }
}

function isInvite(v: unknown): v is SignUpInvite {
  const i = v as Partial<SignUpInvite> | null
  return !!i && typeof i.code === 'string' && typeof i.email === 'string' && typeof i.project === 'string' && !!i.code && !!i.email
}

// Route element for /auth/signup/*: holds wizard state and blocks jumping ahead of the user's progress.
// The invitation page starts it with router state { invite }: a fresh wizard with the invited email filled in.
export function SignUpFlow() {
  const location = useLocation()
  const [state, setState] = useState<SignUpState>(() => {
    const invite = (location.state as { invite?: unknown } | null)?.invite
    if (!isInvite(invite)) return load()
    const fresh = { ...emptySignUpState, invite, email: invite.email }
    save(fresh)
    return fresh
  })
  const password = useRef('')
  const { pathname } = location
  const navigate = useNavigate()

  // Router state survives a reload: clear the hand-over once read, so a reload keeps the progress made since.
  const handedOver = isInvite((location.state as { invite?: unknown } | null)?.invite)
  useEffect(() => {
    if (handedOver) navigate(location.pathname + location.search, { replace: true, state: null })
  }, [handedOver, navigate, location.pathname, location.search])

  const advance = useCallback<SignUpContextValue['advance']>((reached, patch) => {
    setState((prev) => {
      const next = { ...prev, ...patch, reached: Math.max(prev.reached, reached) }
      save(next)
      return next
    })
  }, [])

  const restart = useCallback<SignUpContextValue['restart']>((email) => {
    password.current = ''
    setState((prev) => {
      const same = prev.email === email
      const next = { ...emptySignUpState, email, fullName: same ? prev.fullName : '', invite: prev.invite?.email === email ? prev.invite : null, reached: 1 }
      save(next)
      return next
    })
  }, [])

  const dropInvite = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, invite: null }
      save(next)
      return next
    })
  }, [])

  const getPassword = useCallback(() => password.current, [])
  const setPassword = useCallback((value: string) => {
    password.current = value
  }, [])

  const finish = useCallback(() => {
    password.current = ''
    save(null)
  }, [])

  const value = useMemo(
    () => ({ state, advance, restart, dropInvite, getPassword, setPassword, finish }),
    [state, advance, restart, dropInvite, getPassword, setPassword, finish],
  )

  const stepIndex = SIGNUP_PATHS.findIndex((p) => p === pathname.replace(/\/$/, ''))
  if (stepIndex > state.reached) return <Navigate to={SIGNUP_PATHS[state.reached]} replace />

  return (
    <SignUpContext.Provider value={value}>
      <Outlet />
    </SignUpContext.Provider>
  )
}
