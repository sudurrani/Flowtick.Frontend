import axios from 'axios'
import { env } from './env'
import { getToken } from './auth'

// Endpoints are relative, e.g. api.get('flowtick/projects/me'), matching the old apiRequest() calls.
export const api = axios.create({
  baseURL: env.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// A 401 on a call that carried the token means the session is no longer accepted: the SessionProvider
// registers a handler here that opens the "Session expired" prompt. A 401 without a token (e.g. a wrong
// password on the sign-in form) is an ordinary error for the page to show.
type UnauthorizedHandler = () => void
let onUnauthorized: UnauthorizedHandler | null = null

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.headers?.Authorization) {
      onUnauthorized?.()
    }
    return Promise.reject(error)
  },
)
