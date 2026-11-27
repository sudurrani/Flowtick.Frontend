import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { resetPassword } from '../../api/auth'
import { AuthSplitLayout, type BrandFeature } from '../../components/auth/AuthSplitLayout'
import { PasswordField } from '../../components/auth/PasswordField'
import { PasswordStrength } from '../../components/auth/PasswordStrength'
import { parseApiError } from '../../lib/apiError'
import { isStrongPassword } from '../../lib/passwordRules'
import { paths } from '../../routes/paths'
import './password.css'

const features: BrandFeature[] = [
  { icon: 'key', title: 'Use a unique password', text: 'Do not reuse passwords from other accounts' },
  { icon: 'sliders', title: 'Make it complex', text: 'Mix uppercase, lowercase and numbers' },
  { icon: 'eye-slash', title: 'Keep it private', text: 'Never share your password with anyone' },
]

// Replaces Password/Reset. The email link carries ?email=<address>&code=<code> (same names as the legacy link;
// the legacy address /Password/Reset is redirected here by the router).
// PUT flowtick/auth/reset-password: 204 done; 404 or 409 the link is expired, already used or invalid.
export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const email = params.get('email')
  const code = params.get('code')

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [tried, setTried] = useState(false)

  const reset = useMutation({ mutationFn: () => resetPassword(email ?? '', code ?? '', password) })

  const failure = reset.error ? parseApiError(reset.error) : null
  const expired = failure?.status === 404 || failure?.status === 409
  const serverPassword = failure && !expired ? (failure.fields.password ?? '') : ''
  const banner = failure && !expired && !serverPassword ? failure.message : ''
  const busy = reset.isPending

  const allPassed = isStrongPassword(password)
  const mismatch = confirm !== '' && confirm !== password
  const confirmError = mismatch ? 'The passwords do not match' : tried && confirm === '' ? 'Confirm your new password' : ''

  function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!allPassed || confirm !== password || busy) return
    reset.mutate()
  }

  const edit = (set: (value: string) => void) => (value: string) => {
    set(value)
    if (reset.isError) reset.reset()
  }

  const brand = { brandTitle: 'Set a new password', brandText: 'Choose a strong password to keep your account and your projects safe.', features }

  if (!email || !code || expired) {
    const missing = !email || !code
    return (
      <AuthSplitLayout {...brand}>
        <div className="pw-done">
          <div className="auth-icon-badge pw-badge pw-badge--warn">
            <i className={`bi ${missing ? 'bi-link-45deg' : 'bi-hourglass-bottom'}`} aria-hidden="true" />
          </div>
          <h1 className="auth-title">{missing ? 'This reset link is not valid' : 'This reset link has expired'}</h1>
          <p className="auth-sub">
            {missing
              ? 'The link is incomplete or has been changed. Open it again from your email, or ask for a new one.'
              : 'Reset links work once and expire after a while. Ask for a new one to continue.'}
          </p>
          <Link to={paths.forgotPassword} className="auth-btn pw-btn">
            Request a new link
          </Link>
        </div>
      </AuthSplitLayout>
    )
  }

  if (reset.isSuccess) {
    return (
      <AuthSplitLayout {...brand}>
        <div className="pw-done">
          <div className="auth-icon-badge pw-badge">
            <i className="bi bi-shield-check" aria-hidden="true" />
          </div>
          <h1 className="auth-title">Password updated</h1>
          <p className="auth-sub">You can now sign in with your new password.</p>
          <Link to={paths.login} state={{ email }} className="auth-btn pw-btn">
            Go to sign in
          </Link>
        </div>
      </AuthSplitLayout>
    )
  }

  return (
    <AuthSplitLayout {...brand}>
      <h1 className="auth-title">Set new password</h1>
      <p className="auth-sub">
        For <strong>{email}</strong>
      </p>

      {banner && (
        <div className="auth-alert is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{banner}</span>
        </div>
      )}

      <form noValidate onSubmit={submit} aria-busy={busy}>
        <PasswordField
          id="rp-new"
          label="New password"
          value={password}
          onChange={edit(setPassword)}
          placeholder="Enter your new password"
          autoComplete="new-password"
          error={serverPassword}
          disabled={busy}
          autoFocus
        />
        <PasswordField
          id="rp-confirm"
          label="Confirm password"
          value={confirm}
          onChange={edit(setConfirm)}
          placeholder="Confirm your new password"
          autoComplete="new-password"
          error={confirmError}
          disabled={busy}
        />

        <PasswordStrength password={password} />

        <button className="auth-btn" type="submit" disabled={!allPassed || confirm !== password || busy}>
          {busy ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              Saving…
            </>
          ) : (
            'Reset password'
          )}
        </button>
      </form>

      <p className="auth-foot">
        <Link to={paths.login}>
          <i className="bi bi-arrow-left" aria-hidden="true" /> Back to sign in
        </Link>
      </p>
    </AuthSplitLayout>
  )
}
