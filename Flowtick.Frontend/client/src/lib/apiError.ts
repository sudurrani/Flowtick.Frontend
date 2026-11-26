import axios from 'axios'

export interface ApiErrorInfo {
  /** HTTP status, or null when the server could not be reached. */
  status: number | null
  /** One sentence that is safe to show the user. */
  message: string
  /** Per-field messages (keys are lower-cased field names), for showing next to inputs. */
  fields: Record<string, string>
}

const NETWORK = 'Cannot reach the server. Check your connection and try again.'
const GENERIC = 'Something went wrong. Please try again.'

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function firstText(v: unknown): string | null {
  if (typeof v === 'string') return v.trim() || null
  if (Array.isArray(v)) {
    for (const item of v) {
      const t = firstText(item)
      if (t) return t
    }
  }
  return null
}

/**
 * Turns whatever a call threw into something a screen can show. Mirrors the legacy errorExtractor:
 * 404 and 409 carry one `error` message; other failures carry `errors` (a list, or field -> messages).
 * 401 is handled separately by the session-expired prompt (see setUnauthorizedHandler in lib/api.ts).
 */
export function parseApiError(err: unknown): ApiErrorInfo {
  if (!axios.isAxiosError(err)) return { status: null, message: err instanceof Error && err.message ? err.message : GENERIC, fields: {} }
  if (!err.response) return { status: null, message: NETWORK, fields: {} }

  const { status, data } = err.response
  const fields: Record<string, string> = {}
  let message: string | null = null

  if (isRecord(data)) {
    message = firstText(data.error)
    const errors = data.errors
    if (isRecord(errors)) {
      for (const [key, value] of Object.entries(errors)) {
        const text = firstText(value)
        if (text) fields[key.toLowerCase()] = text
      }
      message = message ?? Object.values(fields)[0] ?? null
    } else {
      message = message ?? firstText(errors) ?? firstText(data.message) ?? firstText(data.title)
    }
  }

  if (!message) {
    message = status === 401 ? 'Your session has expired. Please sign in again.' : status === 403 ? 'You do not have permission to do that.' : status === 404 ? 'We could not find that.' : status >= 500 ? 'The server had a problem. Please try again in a moment.' : GENERIC
  }
  return { status, message, fields }
}
