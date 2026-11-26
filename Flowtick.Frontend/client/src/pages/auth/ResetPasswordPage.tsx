import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AuthSplitLayout, type BrandFeature } from '../../components/auth/AuthSplitLayout'
import { PasswordField } from '../../components/auth/PasswordField'
import { cx } from '../../lib/format'
import { paths } from '../../routes/paths'
import './password.css'

const features: BrandFeature[] = [
  { icon: 'key', title: 'Use a unique password', text: 'Do not reuse passwords from other accounts' },
  { icon: 'sliders', title: 'Make it complex', text: 'Mix uppercase, lowercase and numbers' },
  { icon: 'eye-slash', title: 'Keep it private', text: 'Never share your password with anyone' },
]

// The same four rules as the legacy page.
const rules = [
  { id: 'length', label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { id: 'upper', label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'One lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { id: 'number', label: 'One number', test: (p: string) => /\d/.test(p) },
]
const strengthLabel = ['Weak', 'Weak', 'Weak', 'Medium', 'Strong']

// Replaces Password/Reset. The email link carries ?email=<address>&code=<code> (same names as the
// legacy link). Design only; `?state=` is for reviewing the other screens and goes in Step 4:
//   expired  the link was already used or has expired (legacy: API 404/409, sent back to Forgot password)
//   done     the password was changed
// TODO (Step 4): PUT flowtick/auth/reset-password with { email, code, password } -> 204 = done,
// 404 or 409 = expired. Remove ?state=.
export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const email = params.get('email')
  const code = params.get('code')
  const preview = params.get('state')

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [tried, setTried] = useState(false)
  const [done, setDone] = useState(false)

  const passed = rules.filter((r) => r.test(password)).length
  const allPassed = passed === rules.length
  const mismatch = confirm !== '' && confirm !== password
  const confirmError = mismatch ? 'The passwords do not match' : tried && confirm === '' ? 'Confirm your new password' : ''

  function submit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!allPassed || confirm !== password) return
    setDone(true)
  }

  const brand = { brandTitle: 'Set a new password', brandText: 'Choose a strong password to keep your account and your projects safe.', features }

  if (!email || !code || preview === 'expired') {
    const missing = !email || !code
    return (
      <AuthSplitLayout {...brand}>
        <div className="pw-done">
          <div className="auth-icon-badge pw-badge pw-badge--warn">
            <i className={`bi ${missing ? 'bi-link-45deg' : 'bi-hourglass-bottom'}`} aria-hidden="true" />
          </div>
          <h1 className="auth-title">{missing ? 'This reset link is not valid' : 'This reset link has expired'}</h1>
          <p className="auth-sub">{missing ? 'The link is incomplete or has been changed. Open it again from your email, or ask for a new one.' : 'Reset links work once and expire after 24 hours. Ask for a new one to continue.'}</p>
          <Link to={paths.forgotPassword} className="auth-btn pw-btn">
            Request a new link
          </Link>
        </div>
      </AuthSplitLayout>
    )
  }

  if (done || preview === 'done') {
    return (
      <AuthSplitLayout {...brand}>
        <div className="pw-done">
          <div className="auth-icon-badge pw-badge">
            <i className="bi bi-shield-check" aria-hidden="true" />
          </div>
          <h1 className="auth-title">Password updated</h1>
          <p className="auth-sub">You can now sign in with your new password.</p>
          <Link to={paths.login} className="auth-btn pw-btn">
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

      <form noValidate onSubmit={submit}>
        <PasswordField id="rp-new" label="New password" value={password} onChange={setPassword} placeholder="Enter your new password" autoComplete="new-password" />
        <PasswordField id="rp-confirm" label="Confirm password" value={confirm} onChange={setConfirm} placeholder="Confirm your new password" autoComplete="new-password" error={confirmError} />

        <div className="pw-meter" aria-live="polite">
          <div className="pw-meter__bar" aria-hidden="true">
            <span className={cx('pw-meter__fill', `is-${passed}`)} />
          </div>
          <span className="pw-meter__label">{password === '' ? 'Strength' : strengthLabel[passed]}</span>
        </div>

        <ul className="pw-rules" aria-label="Password must contain">
          {rules.map((r) => {
            const ok = r.test(password)
            return (
              <li key={r.id} className={cx(ok && 'is-ok')}>
                <i className={`bi ${ok ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" /> {r.label}
              </li>
            )
          })}
        </ul>

        <button className="auth-btn" type="submit" disabled={!allPassed || confirm !== password}>
          Reset password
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
