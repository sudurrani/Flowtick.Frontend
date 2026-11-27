import { useEffect, useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { forgotPassword } from '../../api/auth'
import { AuthSplitLayout, type BrandFeature } from '../../components/auth/AuthSplitLayout'
import { parseApiError } from '../../lib/apiError'
import { paths } from '../../routes/paths'
import './password.css'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const RESEND_SECONDS = 30

const features: BrandFeature[] = [
  { icon: 'envelope-check', title: 'Check your inbox', text: 'We email a secure link to the address you used to sign up' },
  { icon: 'clock-history', title: 'Works once', text: 'The link expires after a while; you can always ask for a new one' },
  { icon: 'shield-lock', title: 'Your account stays safe', text: 'Your current password keeps working until you set a new one' },
]

/**
 * Sends the reset link. The gateway answers 409 "Email(x) does not exist" for an unknown address; that counts
 * as sent here, so the page shows the same confirmation either way and cannot reveal who has an account
 * (the same rule as Sign in). Other failures (network, server) are shown.
 */
async function requestLink(email: string): Promise<void> {
  try {
    await forgotPassword(email)
  } catch (err) {
    if (parseApiError(err).status === 409) return
    throw err
  }
}

// Replaces Forgot/Password.
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [tried, setTried] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (seconds <= 0) return
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [seconds])

  const send = useMutation({
    mutationFn: (address: string) => requestLink(address),
    onSuccess: (_, address) => {
      setSentTo(address)
      setSeconds(RESEND_SECONDS)
    },
  })
  const resend = useMutation({
    mutationFn: (address: string) => requestLink(address),
    onSuccess: () => setSeconds(RESEND_SECONDS),
  })

  const failure = send.error ? parseApiError(send.error) : null
  const fieldError = failure?.fields.email ?? ''
  const emailError = tried && !EMAIL_RE.test(email.trim()) ? 'Enter a valid email address' : fieldError
  const busy = send.isPending

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setTried(true)
    const address = email.trim()
    if (!EMAIL_RE.test(address) || busy) return
    send.mutate(address)
  }

  return (
    <AuthSplitLayout brandTitle="Forgot your password? It happens." brandText="Enter your email and we will send you a link to choose a new one." features={features}>
      {sentTo === null ? (
        <>
          <h1 className="auth-title">Forgot password?</h1>
          <p className="auth-sub">Enter the email you signed up with and we will send you a link to reset your password.</p>

          {failure && !fieldError && (
            <div className="auth-alert is-error" role="alert">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              <span>{failure.message}</span>
            </div>
          )}

          <Form noValidate onSubmit={onSubmit} aria-busy={busy}>
            <div className="auth-field">
              <label htmlFor="fp-email">Email address</label>
              <Form.Control
                id="fp-email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="you@example.com"
                value={email}
                isInvalid={!!emailError}
                aria-describedby={emailError ? 'fp-email-error' : undefined}
                disabled={busy}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (send.isError) send.reset()
                }}
              />
              <Form.Control.Feedback id="fp-email-error" type="invalid">
                {emailError}
              </Form.Control.Feedback>
            </div>
            <button className="auth-btn" type="submit" disabled={busy}>
              {busy ? (
                <>
                  <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <i className="bi bi-send" aria-hidden="true" /> Send reset link
                </>
              )}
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
            If an account exists for <strong>{sentTo}</strong>, a reset link is on its way. The link works once and expires after a while.
          </p>
          <p className="auth-fine pw-center">
            Nothing after 5 minutes? Check your spam folder or{' '}
            <button type="button" className="pw-linkbtn" disabled={seconds > 0 || resend.isPending} onClick={() => resend.mutate(sentTo)}>
              {resend.isPending ? 'sending…' : seconds > 0 ? `send it again in ${seconds}s` : 'send it again'}
            </button>
            .
          </p>
          {resend.isSuccess && (
            <p className="pw-resent" role="status">
              <i className="bi bi-check-circle-fill" aria-hidden="true" /> Sent again.
            </p>
          )}
          {resend.isError && (
            <div className="auth-alert is-error" role="alert" style={{ marginTop: 12 }}>
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              <span>{parseApiError(resend.error).message}</span>
            </div>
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
