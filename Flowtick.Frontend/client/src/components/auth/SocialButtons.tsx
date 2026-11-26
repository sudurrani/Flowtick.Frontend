import { features } from '../../lib/env'

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z" />
      <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.96H.957C.347 6.175 0 7.55 0 9s.348 2.825.957 4.04l3.007-2.333z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
    </svg>
  )
}

function FacebookMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="#1877F2" aria-hidden="true">
      <path d="M18 9c0-4.97-4.03-9-9-9S0 4.03 0 9c0 4.49 3.29 8.21 7.59 8.88v-6.28H5.31V9h2.28V7.02c0-2.25 1.34-3.49 3.39-3.49.98 0 2.01.18 2.01.18v2.21h-1.13c-1.11 0-1.46.69-1.46 1.4V9h2.49l-.4 2.6h-2.09v6.28C14.71 17.21 18 13.49 18 9z" />
    </svg>
  )
}

interface SocialButtonsProps {
  /** Text before the provider name, e.g. "Continue with". */
  verb?: string
  dividerLabel?: string
}

/**
 * Google / Facebook sign-in buttons.
 * Designed but hidden: set VITE_ENABLE_SOCIAL_LOGIN=true to show them, then wire up the handlers below.
 */
export function SocialButtons({ verb = 'Continue with', dividerLabel = 'Or continue with' }: SocialButtonsProps) {
  if (!features.socialLogin) return null

  // TODO: connect to the OAuth endpoints once the backend supports them.
  const onGoogle = () => {}
  const onFacebook = () => {}

  return (
    <>
      <div className="auth-divider"><span>{dividerLabel}</span></div>
      <div className="auth-social">
        <button type="button" className="auth-social-btn" onClick={onGoogle}>
          <GoogleMark /> <span>{verb} Google</span>
        </button>
        <button type="button" className="auth-social-btn" onClick={onFacebook}>
          <FacebookMark /> <span>{verb} Facebook</span>
        </button>
      </div>
    </>
  )
}
