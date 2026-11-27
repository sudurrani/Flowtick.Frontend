import { createContext, useContext } from 'react'
import type { SignUpState } from '../../../types/signup'

export interface SignUpContextValue {
  state: SignUpState
  /** Merge `patch` into the state and mark `reached` (never lowers it). */
  advance: (reached: number, patch?: Partial<SignUpState>) => void
  /** Start again from step 1 with a new code sent to `email` (keeps the name, and the invitation, if the email is the same). */
  restart: (email: string) => void
  /** Forget the invitation and continue as a normal sign-up ("Use a different email"). */
  dropInvite: () => void
  /** The password, held in memory only. Empty after a page refresh. */
  getPassword: () => string
  setPassword: (value: string) => void
  /** Clears the wizard (storage and memory) without re-rendering it: call just before leaving the wizard. */
  finish: () => void
}

export const SignUpContext = createContext<SignUpContextValue | null>(null)

export function useSignUp(): SignUpContextValue {
  const ctx = useContext(SignUpContext)
  if (!ctx) throw new Error('useSignUp must be used inside <SignUpFlow>')
  return ctx
}
