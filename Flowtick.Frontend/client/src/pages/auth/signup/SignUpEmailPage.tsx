import { useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { sendVerificationCode } from '../../../api/signup'
import { AuthSplitLayout } from '../../../components/auth/AuthSplitLayout'
import { SocialButtons } from '../../../components/auth/SocialButtons'
import { StepProgress } from '../../../components/auth/StepProgress'
import { parseApiError } from '../../../lib/apiError'
import { paths } from '../../../routes/paths'
import { useSignUp } from './signUpContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUpEmailPage() {
  const { state, restart, dropInvite } = useSignUp()
  const invite = state.invite
  const navigate = useNavigate()
  const [email, setEmail] = useState(state.email)
  const [tried, setTried] = useState(false)

  const send = useMutation({
    mutationFn: (address: string) => sendVerificationCode(address),
    onSuccess: (_, address) => {
      restart(address)
      navigate('/auth/signup/verify')
    },
  })

  const failure = send.error ? parseApiError(send.error) : null
  // 409 from the gateway: the address cannot be used for a new account (legacy shows the server's message).
  const conflict = failure?.status === 409
  const fieldError = failure?.fields.email ?? ''
  const error = tried && !EMAIL_RE.test(email.trim()) ? 'Enter a valid email address' : fieldError
  const busy = send.isPending

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    const address = email.trim()
    if (!EMAIL_RE.test(address) || busy) return
    send.mutate(address)
  }

  return (
    <AuthSplitLayout
      brandTitle="Manage your projects with ease"
      brandText="Streamline your workflow, collaborate with your team, and deliver projects on time with our powerful task management platform."
    >
      <StepProgress current={0} />
      <h1 className="auth-title">Get started with Flowtick</h1>
      {invite ? (
        <p className="auth-sub">
          Create your account to join <strong>{invite.project}</strong>. We&rsquo;ll send a code to the invited address.
        </p>
      ) : (
        <p className="auth-sub">Free to start. No credit card required.</p>
      )}

      {failure && !fieldError && (
        <div className="auth-alert is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>
            {failure.message}
            {conflict && (
              <>
                {' '}
                <Link to={paths.login} state={{ email: email.trim() }}>
                  Sign in instead?
                </Link>
              </>
            )}
          </span>
        </div>
      )}

      <Form noValidate onSubmit={onSubmit} aria-busy={busy}>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <Form.Control
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="you@example.com"
            value={email}
            isInvalid={!!error}
            aria-describedby={error ? 'email-error' : undefined}
            disabled={busy}
            readOnly={!!invite}
            onChange={(e) => {
              setEmail(e.target.value)
              if (send.isError) send.reset()
            }}
          />
          <Form.Control.Feedback id="email-error" type="invalid">
            {error}
          </Form.Control.Feedback>
          {invite && (
            <div className="hint">
              The invitation is for this address.{' '}
              <button type="button" className="auth-linkbtn" disabled={busy} onClick={dropInvite}>
                Use a different email
              </button>{' '}
              (you will not join {invite.project}).
            </div>
          )}
        </div>
        <button className="auth-btn" type="submit" disabled={busy}>
          {busy ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              Sending code…
            </>
          ) : (
            'Sign up'
          )}
        </button>
      </Form>

      {/* Social sign-up would not carry the invitation, so it is hidden while one is in progress. */}
      {!invite && <SocialButtons dividerLabel="Or sign up with" verb="Sign up with" />}

      <p className="auth-foot">
        Already have an account? <Link to={paths.login}>Sign in</Link>
      </p>
    </AuthSplitLayout>
  )
}
