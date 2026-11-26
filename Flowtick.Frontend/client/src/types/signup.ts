export interface SignUpState {
  email: string
  fullName: string
  workType: string | null
  /** Highest step completed: 0 none, 1 email, 2 verified, 3 account, 4 work type (or skipped). */
  reached: number
}

export const emptySignUpState: SignUpState = { email: '', fullName: '', workType: null, reached: 0 }

export const SIGNUP_STEPS = ['Email', 'Verify', 'Account', 'Work', 'Project'] as const

export const SIGNUP_PATHS = [
  '/auth/signup',
  '/auth/signup/verify',
  '/auth/signup/account',
  '/auth/signup/work-type',
  '/auth/signup/project',
] as const
