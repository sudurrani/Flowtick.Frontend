import { useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { AuthSplitLayout, type BrandFeature } from '../../components/auth/AuthSplitLayout'
import { paths } from '../../routes/paths'
import './password.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const features: BrandFeature[] = [
  { icon: 'envelope-check', title: 'Check your inbox', text: 'We email a secure link to the address you used to sign up' },
  { icon: 'clock-history', title: 'Valid for 24 hours', text: 'After that you can simply ask for a new link' },
  { icon: 'shield-lock', title: 'Your account stays safe', text: 'Your current password keeps working until you set a new one' },
]

// Replaces Forgot/Password. Design only: Send shows the confirmation screen.
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [tried, setTried] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [resent, setResent] = useState(false)

  const emailError = tried && !EMAIL_RE.test(email.trim()) ? 'Enter a valid email address' : ''

  function send(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    if (!EMAIL_RE.test(email.trim())) return
    // TODO (Step 4): POST flowtick/auth/forgot-password with { email } (200 on success).
    // Show this same confirmation whether or not the address has an account, so the page
    // cannot be used to find out who is registered.
    setSentTo(email.trim())
  }

  function resend() {
    // TODO (Step 4): call the same endpoint again.
    setResent(true)
  }

  return (
    <AuthSplitLayout brandTitle="Forgot your password? It happens." brandText="Enter your email and we will send you a link to choose a new one." features={features}>
      {sentTo === null ? (
        <>
          <h1 className="auth-title">Forgot password?</h1>
          <p className="auth-sub">Enter the email you signed up with and we will send you a link to reset your password.</p>

          <Form noValidate onSubmit={send}>
            <div className="auth-field">
              <label htmlFor="fp-email">Email address</label>
              <Form.Control id="fp-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} isInvalid={!!emailError} onChange={(e) => setEmail(e.target.value)} />
              <Form.Control.Feedback type="invalid">{emailError}</Form.Control.Feedback>
            </div>
            <button className="auth-btn" type="submit">
              <i className="bi bi-send" aria-hidden="true" /> Send reset link
            </button>
          </Form>
        </>
      ) : (
        <div className="pw-done">
          <div className="auth-icon-badge pw-badge">
            <i className="bi bi-envelope-check" aria-hidden="true" />
          </div>
          <h1 className="auth-title">Check your email</h1>
          <p className="auth-sub">
            If an account exists for <strong>{sentTo}</strong>, a reset link is on its way. It expires in 24 hours.
          </p>
          <p className="auth-fine pw-center">
            Nothing after 5 minutes? Check your spam folder or{' '}
            <button type="button" className="pw-linkbtn" onClick={resend}>
              send it again
            </button>
            .
          </p>
          {resent && (
            <p className="pw-resent" role="status">
              <i className="bi bi-check-circle-fill" aria-hidden="true" /> Sent again.
            </p>
          )}
        </div>
      )}

      <p className="auth-foot">
        <Link to={paths.login}>
          <i className="bi bi-arrow-left" aria-hidden="true" /> Back to sign in
        </Link>
      </p>
    </AuthSplitLayout>
  )
}
