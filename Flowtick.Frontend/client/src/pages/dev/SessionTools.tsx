import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../../components/auth/sessionContext'
import { useSignOut } from '../../hooks/useSignOut'
import { setToken } from '../../lib/auth'
import { DEV_GUARDS_KEY, features } from '../../lib/env'
import { paths } from '../../routes/paths'

// Development only (the /dev/pages route does not exist in production builds).
// These buttons create a FAKE token so the session plumbing can be tried without the server: guards, a short
// expiry, tab sync and sign out. Real sign-in is on /auth/login. The gateway rejects a fake token (it is not
// signed), which is exactly what a 401 looks like.

const CLAIMS = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/'

function base64Url(value: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fakeToken(seconds: number): string {
  const payload = {
    [`${CLAIMS}nameidentifier`]: '1',
    [`${CLAIMS}name`]: 'Shahid Ullah',
    [`${CLAIMS}emailaddress`]: 'shahid.ullah@example.com',
    exp: Math.floor(Date.now() / 1000) + seconds,
  }
  return `${base64Url({ alg: 'none', typ: 'JWT' })}.${base64Url(payload)}.dev-only`
}

function storedIn(): string {
  try {
    if (localStorage.getItem('flowtick.session')) return 'localStorage (Remember me)'
    if (sessionStorage.getItem('flowtick.session')) return 'sessionStorage (this browser session)'
  } catch {
    return 'storage blocked (memory only)'
  }
  return 'memory only'
}

function left(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 120) return `${s}s`
  const m = Math.round(s / 60)
  return m < 120 ? `${m} min` : `${Math.round(m / 60)} h`
}

function setDevGuards(on: boolean) {
  try {
    if (on) sessionStorage.setItem(DEV_GUARDS_KEY, 'on')
    else sessionStorage.removeItem(DEV_GUARDS_KEY)
  } catch {
    // Storage blocked: nothing to switch.
  }
  window.location.reload()
}

export function SessionTools() {
  const { ready, user, expired } = useSession()
  const signOut = useSignOut()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])

  let guardsForced = false
  try {
    guardsForced = sessionStorage.getItem(DEV_GUARDS_KEY) === 'on'
  } catch {
    // ignore
  }

  return (
    <section className="pi-group pi-session" aria-label="Session tools">
      <h2>Session tools (development only)</h2>
      <p className="pi-note">
        Fake tokens for trying the session without the server (e.g. a 20-second expiry). They are not signed, so the server rejects them: use the real Sign in for anything that calls the API.
      </p>

      <dl className="pi-facts">
        <dt>Route guards</dt>
        <dd>
          {features.requireAuth ? 'On' : 'Off (VITE_REQUIRE_AUTH=false)'}
          {guardsForced && ' · forced on in this tab'}{' '}
          <button type="button" className="pi-btn is-link" onClick={() => setDevGuards(!guardsForced)}>
            {guardsForced ? 'Stop forcing' : 'Force on in this tab'}
          </button>
        </dd>
        <dt>Session</dt>
        <dd>
          {!ready
            ? 'Checking other tabs…'
            : user
              ? `${user.name} (id ${user.id ?? '?'}) · stored in ${storedIn()}`
              : 'Signed out'}
        </dd>
        <dt>Expires</dt>
        <dd>
          {!user
            ? '—'
            : user.expiresAt === null
              ? 'No expiry in token'
              : expired
                ? 'Expired'
                : `in ${left(user.expiresAt - now)} (${new Date(user.expiresAt).toLocaleTimeString()})`}
        </dd>
      </dl>

      <div className="pi-actions">
        <button type="button" className="pi-btn" onClick={() => setToken(fakeToken(8 * 3600), true)}>
          Sign in, Remember me (8 h)
        </button>
        <button type="button" className="pi-btn" onClick={() => setToken(fakeToken(8 * 3600), false)}>
          Sign in, this browser session (8 h)
        </button>
        <button type="button" className="pi-btn" onClick={() => setToken(fakeToken(20), false)}>
          Sign in, expires in 20 s
        </button>
        <button type="button" className="pi-btn is-quiet" onClick={() => signOut()} disabled={!user}>
          Sign out
        </button>
        <Link className="pi-btn is-quiet" to={paths.dashboard}>
          Open Home
        </Link>
      </div>
    </section>
  )
}
