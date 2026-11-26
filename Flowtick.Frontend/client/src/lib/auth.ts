// The one place that keeps the sign-in token (a JWT from POST flowtick/auth/login).
//
// The app always reads the token from memory. Browser storage is only a copy so a reload keeps you signed in:
//   - "Remember me" ticked     -> localStorage   (survives closing the browser, until the token expires)
//   - "Remember me" not ticked -> sessionStorage (gone when the browser closes)
// Never both. Tabs share the session over a BroadcastChannel, so a new tab opened from a signed-in one does not
// ask you to sign in again, and signing in or out in one tab updates every tab.
//
// No page or component may read or write the token anywhere else. See README, Step 4 > Auth.

import { isExpired, readSession } from './jwt'

const KEY = 'flowtick.session'
/** Id of the last person who signed in here, so their saved filters are cleared if someone else signs in. */
const OWNER_KEY = 'flowtick.owner'
/** The legacy app's key. Never used by this app; removed if found. */
const LEGACY_KEY = 'accessToken'
/** Saved by this app but not personal, so kept on sign-out. */
const KEEP = new Set(['flowtick.sidebar.collapsed'])

const CHANNEL = 'flowtick.auth'
/** How long a new tab waits for an open tab to share its session. Replies take a few milliseconds. */
const TAB_SYNC_WAIT_MS = 250

type Message =
  | { type: 'ask' }
  | { type: 'share'; token: string }
  | { type: 'signed-in'; token: string; remember: boolean }
  | { type: 'signed-out' }

let token: string | null = null
let ready = false
const listeners = new Set<() => void>()
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CHANNEL)

// ---------- storage helpers (storage can be blocked, e.g. some private modes) ----------

function read(storage: () => Storage, key: string): string | null {
  try {
    return storage().getItem(key)
  } catch {
    return null
  }
}

function write(storage: () => Storage, key: string, value: string | null): void {
  try {
    if (value === null) storage().removeItem(key)
    else storage().setItem(key, value)
  } catch {
    // The session then lives in memory only, which still works until a reload.
  }
}

const local = () => localStorage
const session = () => sessionStorage

/** True when the value is a readable JWT that has not expired. */
function usable(value: string | null): value is string {
  const s = value ? readSession(value) : null
  return !!s && !isExpired(s)
}

function notify(): void {
  for (const listener of listeners) listener()
}

function adopt(value: string | null): void {
  if (value === token) return
  token = value
  notify()
}

// ---------- start-up: read the stored copy, or ask the other tabs ----------

function loadStored(): void {
  write(local, LEGACY_KEY, null)
  for (const storage of [local, session]) {
    const value = read(storage, KEY)
    if (usable(value)) {
      token = value
      return
    }
    if (value !== null) write(storage, KEY, null) // expired or unreadable
  }
}

loadStored()

if (token || !channel) {
  ready = true
} else {
  // A tab opened from a signed-in tab (sessionStorage is per tab) gets the session from it.
  channel.postMessage({ type: 'ask' } satisfies Message)
  setTimeout(() => {
    ready = true
    notify()
  }, TAB_SYNC_WAIT_MS)
}

channel?.addEventListener('message', (event: MessageEvent<Message>) => {
  const msg = event.data
  switch (msg?.type) {
    case 'ask':
      if (token && usable(token)) channel.postMessage({ type: 'share', token } satisfies Message)
      break
    case 'share':
      if (!token && usable(msg.token)) {
        write(session, KEY, msg.token)
        ready = true
        adopt(msg.token)
      }
      break
    case 'signed-in':
      // A remembered token is already in the shared localStorage; otherwise keep this tab's own copy.
      if (!msg.remember) write(session, KEY, msg.token)
      else write(session, KEY, null)
      adopt(msg.token)
      break
    case 'signed-out':
      write(session, KEY, null)
      adopt(null)
      break
  }
})

// ---------- public API ----------

/** The current token, or null when signed out. It may have expired; the session layer handles that. */
export function getToken(): string | null {
  return token
}

/** False only during the first moments of a new tab, while it asks the other tabs for a session. */
export function isAuthReady(): boolean {
  return ready
}

/** Calls the listener whenever the token or the ready state changes. Returns the unsubscribe function. */
export function subscribeAuth(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Stores a fresh token after sign-in. `remember` picks localStorage over sessionStorage. */
export function setToken(value: string, remember: boolean): void {
  // Someone else signing in on this browser must not see the previous person's saved filters.
  const owner = readSession(value)?.id ?? null
  const previous = read(local, OWNER_KEY)
  if (previous !== null && owner !== null && previous !== String(owner)) clearUserData()
  if (owner !== null) write(local, OWNER_KEY, String(owner))

  write(remember ? local : session, KEY, value)
  write(remember ? session : local, KEY, null)
  ready = true
  adopt(value)
  channel?.postMessage({ type: 'signed-in', token: value, remember } satisfies Message)
}

/**
 * Forgets the token in this tab and every other tab.
 * `keepUserData` keeps saved view settings (filters), used when a session simply expired and the same
 * person is likely to sign straight back in. An explicit sign-out removes them.
 */
export function clearToken({ keepUserData = false }: { keepUserData?: boolean } = {}): void {
  write(local, KEY, null)
  write(session, KEY, null)
  if (!keepUserData) clearUserData()
  adopt(null)
  channel?.postMessage({ type: 'signed-out' } satisfies Message)
}

/** Removes what this app saved about the signed-in person (e.g. My Tasks filters), keeping layout preferences. */
export function clearUserData(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('flowtick.') && key !== KEY && !KEEP.has(key)) localStorage.removeItem(key)
    }
  } catch {
    // Storage is blocked; there is nothing to clear then.
  }
}
