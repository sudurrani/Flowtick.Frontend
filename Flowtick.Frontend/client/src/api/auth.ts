import { apiPost, apiPut } from './http'

/**
 * Emails a reset link (legacy Forgot/Password: 200 sent). An unknown address answers
 * 409 { error: "Email(x) does not exist" } (checked live 2026-11-27); the page treats that as sent,
 * so it cannot be used to find out who has an account.
 */
export function forgotPassword(email: string): Promise<void> {
  return apiPost<void>('flowtick/auth/forgot-password', { email })
}

/**
 * Sets a new password from the emailed link (legacy Password/Reset). 204 done; 404 or 409 the link is
 * expired, already used or invalid (an unknown email also gives 409).
 */
export function resetPassword(email: string, code: string, password: string): Promise<void> {
  return apiPut<void>('flowtick/auth/reset-password', { email, code, password })
}

/**
 * What POST flowtick/auth/login returns (checked against the live gateway on 2026-11-26). It is not wrapped in
 * { data }. The access token is a JWT that lasts 4 hours, whether or not "remember" is sent.
 * `refresh_token` is not used or kept: the gateway exposes no refresh endpoint to the legacy app, and keeping an
 * unused long-lived credential in the browser would only add risk.
 */
interface LoginResponse {
  access_token?: string
  name?: string
  expires_in?: number
  token_type?: string
  is_admin?: boolean
}

/**
 * Signs in and resolves to the access token.
 * Errors: 401 { error } wrong email or password (or an unknown email), 422 { errors: { Email: ... } } invalid input.
 */
export async function login(email: string, password: string, remember: boolean): Promise<string> {
  const res = await apiPost<LoginResponse>('flowtick/auth/login', { email, password, remember })
  const token = res?.access_token
  if (typeof token !== 'string' || token.split('.').length !== 3) {
    throw new Error('Sign-in did not complete. Please try again.')
  }
  return token
}
