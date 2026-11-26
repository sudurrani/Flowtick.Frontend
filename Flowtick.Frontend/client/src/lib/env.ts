function required(name: 'VITE_APP_ENV' | 'VITE_API_BASE_URL'): string {
  const value = import.meta.env[name]
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Check .env.${import.meta.env.MODE} or .env.local.`,
    )
  }
  return value
}

export const env = {
  appEnv: required('VITE_APP_ENV'),
  apiBaseUrl: required('VITE_API_BASE_URL'),
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const

/** Development only: /dev/pages can force the route guards on for the current tab. */
export const DEV_GUARDS_KEY = 'flowtick.dev.guards'
function devGuardsForced(): boolean {
  if (!import.meta.env.DEV) return false
  try {
    return sessionStorage.getItem(DEV_GUARDS_KEY) === 'on'
  } catch {
    return false
  }
}

// Feature switches
export const features = {
  // Google / Facebook buttons: designed, hidden until the backend supports them.
  socialLogin: import.meta.env.VITE_ENABLE_SOCIAL_LOGIN === 'true',
  // Sign-in required for the app pages. Always on in production builds. In development it can be switched off
  // (VITE_REQUIRE_AUTH=false) so the pages that still run on sample data open without a session; the
  // /dev/pages "Session tools" can turn it back on for one tab to try the guards.
  requireAuth: import.meta.env.PROD || import.meta.env.VITE_REQUIRE_AUTH !== 'false' || devGuardsForced(),
} as const
