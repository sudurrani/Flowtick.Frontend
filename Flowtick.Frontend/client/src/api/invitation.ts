import { api } from '../lib/api'
import { apiGet } from './http'
import { readIssuedToken } from './issuedToken'

// Project invitation, ported from legacy wwwroot/js/FunctionalityJS/Project/invitatoin.js.
// The email link is /Project/Invitation?flowtick=<code>&email=<address>&project=<name> (redirected to /invitation).
// Checked live 2026-11-27: user/exist answers { isExist } (200, not wrapped); join answers 409 for an unknown email
// or a wrong code ("Invitation does not exist for Email(x) and code(y)"). A successful join (201) is not tested.

/** Whether the invited address already has an account (decides Join or Create account and join). */
export async function userExists(email: string): Promise<boolean> {
  const res = await apiGet<{ isExist?: boolean }>('flowtick/user/exist', { email })
  return res?.isExist === true
}

/** Joins the project and resolves to the access token the gateway returns (201): the person is then signed in. */
export async function joinProject(email: string, code: string): Promise<string> {
  const res = await api.post<unknown>('flowtick/project/member/join', { email, code })
  return readIssuedToken(res.data, 'You joined the project, but we could not sign you in. Please sign in to continue.')
}
