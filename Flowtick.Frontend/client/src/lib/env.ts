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

// Feature switches
export const features = {
  // Google / Facebook buttons: designed, hidden until the backend supports them.
  socialLogin: import.meta.env.VITE_ENABLE_SOCIAL_LOGIN === 'true',
} as const
