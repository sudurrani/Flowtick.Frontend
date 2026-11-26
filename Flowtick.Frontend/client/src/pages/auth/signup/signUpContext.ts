import { createContext, useContext } from 'react'
import type { SignUpState } from '../../../types/signup'

export interface SignUpContextValue {
  state: SignUpState
  /** Merge `patch` into the state and mark `reached` (never lowers it). */
  advance: (reached: number, patch?: Partial<SignUpState>) => void
  reset: () => void
}

export const SignUpContext = createContext<SignUpContextValue | null>(null)

export function useSignUp(): SignUpContextValue {
  const ctx = useContext(SignUpContext)
  if (!ctx) throw new Error('useSignUp must be used inside <SignUpFlow>')
  return ctx
}
