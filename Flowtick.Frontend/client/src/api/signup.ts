import { api } from '../lib/api'
import { apiGet, apiPost } from './http'
import { readIssuedToken } from './issuedToken'

// The sign-up calls, in wizard order. Ported from the legacy wwwroot/js/FunctionalityJS/Auth/SignUp/*.js.
// None of them needs a token: the person has no session until their first project is created.
//
// Checked against the live gateway on 2026-11-27: work/types and work-type/roles/{id} (public, wrapped in { data }).
// NOT yet checked live (they create data or send email): email/verification, email-code/verification,
// auth/register, projects. Shapes below come from the legacy code.

/** A card on the work type and role screens. `icon` is a Bootstrap Icons class such as "bi-code-slash". */
export interface WorkOption {
  id: number
  name: string
  description: string
  icon: string
}

/** Emails a verification code. Legacy: 200 sent; 409 is an error the server explains (e.g. email already registered). */
export function sendVerificationCode(email: string): Promise<void> {
  return apiPost<void>('flowtick/email/verification', { email })
}

/** Checks the emailed code. Legacy: 200 correct; 404 wrong or expired. */
export function verifyCode(email: string, code: string): Promise<void> {
  return apiPost<void>('flowtick/email-code/verification', { email, code })
}

export interface RegisterInput {
  email: string
  code: string
  fullName: string
  password: string
  userWorkTypeId: number | null
  userWorkTypeRoleId: number | null
}

/**
 * Creates the account (201, no token). The legacy app calls it again with the same email, code and password
 * to save the work type and then the role, so the gateway treats a repeat as an update.
 */
export function register(input: RegisterInput): Promise<void> {
  return apiPost<void>('flowtick/auth/register', input)
}

export function getWorkTypes(): Promise<WorkOption[]> {
  return apiGet<WorkOption[]>('flowtick/work/types')
}

export function getWorkTypeRoles(workTypeId: number): Promise<WorkOption[]> {
  return apiGet<WorkOption[]>(`flowtick/work-type/roles/${workTypeId}`)
}

/** Board type ids the gateway uses for a new project (legacy project.js). Basic (2) is hidden in the legacy UI. */
export const BOARD_TYPE = { scrum: 1, kanban: 3 } as const
export type ProjectTemplate = keyof typeof BOARD_TYPE

/**
 * Creates the first project and resolves to the access token it returns: this is the moment the new person is
 * signed in. Legacy reads `responseJSON.token.accessToken` from the top level of the body, so this skips the
 * `{ data }` unwrapping in http.ts and looks at both places.
 * `key` is required by the gateway (422 "The Key field is required.", seen 2026-11-27) although the legacy
 * pages never sent it.
 */
export async function createFirstProject(name: string, key: string, email: string, template: ProjectTemplate): Promise<string> {
  const res = await api.post<unknown>('flowtick/projects', { name, key, email, boardTypeId: BOARD_TYPE[template] })
  return readIssuedToken(res.data, 'Your project was created, but we could not sign you in. Please sign in to continue.')
}
