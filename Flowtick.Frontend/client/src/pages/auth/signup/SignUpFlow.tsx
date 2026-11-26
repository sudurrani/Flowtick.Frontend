import { useCallback, useMemo, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { emptySignUpState, SIGNUP_PATHS, type SignUpState } from '../../../types/signup'
import { SignUpContext, type SignUpContextValue } from './signUpContext'

const STORAGE_KEY = 'flowtick.signup'

// The password is never stored; only the non-sensitive progress of the wizard, so a refresh keeps the step.
function load(): SignUpState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? { ...emptySignUpState, ...(JSON.parse(raw) as Partial<SignUpState>) } : emptySignUpState
  } catch {
    return emptySignUpState
  }
}

function save(state: SignUpState) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable: the wizard still works, it just won't survive a refresh */
  }
}

// Route element for /auth/signup/*: holds wizard state and blocks jumping ahead of the user's progress.
export function SignUpFlow() {
  const [state, setState] = useState<SignUpState>(load)
  const { pathname } = useLocation()

  const advance = useCallback<SignUpContextValue['advance']>((reached, patch) => {
    setState((prev) => {
      const next = { ...prev, ...patch, reached: Math.max(prev.reached, reached) }
      save(next)
      return next
    })
  }, [])

  const reset = useCallback(() => {
    save(emptySignUpState)
    setState(emptySignUpState)
  }, [])

  const value = useMemo(() => ({ state, advance, reset }), [state, advance, reset])

  const stepIndex = SIGNUP_PATHS.findIndex((p) => p === pathname.replace(/\/$/, ''))
  if (stepIndex > state.reached) return <Navigate to={SIGNUP_PATHS[state.reached]} replace />

  return (
    <SignUpContext.Provider value={value}>
      <Outlet />
    </SignUpContext.Provider>
  )
}
