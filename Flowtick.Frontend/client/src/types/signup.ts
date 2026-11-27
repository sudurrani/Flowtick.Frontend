/** The invitation a new person is signing up for (from /invitation). Its email is locked in the wizard. */
export interface SignUpInvite {
  code: string
  email: string
  project: string
}

export interface SignUpState {
  /** Set when sign-up started from an invitation: after the Account step the person goes back to join. */
  invite: SignUpInvite | null
  email: string
  fullName: string
  /**
   * The emailed code, needed again by every register call. Kept in sessionStorage with the rest of the wizard
   * so a refresh does not force a new code; it is short-lived and removed when the wizard ends.
   * The password is never stored (memory only, see SignUpFlow).
   */
  code: string
  /** Highest step completed: 0 none, 1 code sent, 2 verified, 3 account created, 4 work type saved or skipped. */
  reached: number
}

export const emptySignUpState: SignUpState = { invite: null, email: '', fullName: '', code: '', reached: 0 }

/** The invitation page's address for an invite (same query names as the legacy email link). */
export function invitationHref(invite: SignUpInvite): string {
  const q = new URLSearchParams({ flowtick: invite.code, email: invite.email, project: invite.project })
  return `/invitation?${q.toString()}`
}

export const SIGNUP_STEPS = ['Email', 'Verify', 'Account', 'Work', 'Project'] as const

export const SIGNUP_PATHS = [
  '/auth/signup',
  '/auth/signup/verify',
  '/auth/signup/account',
  '/auth/signup/work-type',
  '/auth/signup/project',
] as const
