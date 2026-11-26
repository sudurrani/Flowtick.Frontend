interface ImportMetaEnv {
  readonly VITE_APP_ENV: 'development' | 'production'
  readonly VITE_API_BASE_URL: string
  readonly VITE_ENABLE_SOCIAL_LOGIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
