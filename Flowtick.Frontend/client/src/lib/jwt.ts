// Reads the claims of a JWT. Pure: it does not know where the token is stored (that is lib/auth.ts).
// The signature is not checked here; only the server can do that. These values are for display and expiry timing.

// Claim names the .NET backend puts in the access token (see the README, Step 4 > Auth).
const CLAIM_NAME = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
const CLAIM_ID = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
const CLAIM_EMAIL = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'

export interface SessionUser {
  id: number | null
  name: string
  email: string
  /** Milliseconds since the epoch, or null when the token has no expiry. */
  expiresAt: number | null
}

function decodePayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    )
    const parsed: unknown = JSON.parse(json)
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

const text = (v: unknown) => (typeof v === 'string' ? v : '')

/** What a token says about the signed-in user, or null if it is missing or unreadable. */
export function readSession(token: string | null): SessionUser | null {
  if (!token) return null
  const claims = decodePayload(token)
  if (!claims) return null
  const id = Number(claims[CLAIM_ID])
  const exp = Number(claims.exp)
  return {
    id: Number.isFinite(id) && id > 0 ? id : null,
    name: text(claims[CLAIM_NAME]) || text(claims.name),
    email: text(claims[CLAIM_EMAIL]) || text(claims.email),
    expiresAt: Number.isFinite(exp) && exp > 0 ? exp * 1000 : null,
  }
}

/** True when the session has an expiry time and it has passed. A token without `exp` never expires here; the server decides. */
export function isExpired(session: SessionUser, now = Date.now()): boolean {
  return session.expiresAt !== null && session.expiresAt <= now
}
