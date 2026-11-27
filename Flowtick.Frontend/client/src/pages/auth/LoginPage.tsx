import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { login } from '../../api/auth'
import { AuthSplitLayout } from '../../components/auth/AuthSplitLayout'
import { PasswordField } from '../../components/auth/PasswordField'
import { SocialButtons } from '../../components/auth/SocialButtons'
import { parseApiError } from '../../lib/apiError'
import { setToken } from '../../lib/auth'
import { safeRedirect } from '../../lib/redirect'
import { paths } from '../../routes/paths'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// The gateway answers "Email not found" or "Invalid email or password". Showing one message for both stops the
// form from telling a stranger which email addresses have an account.
const WRONG_CREDENTIALS = 'Incorrect email or password.'

// Sign-up can hand over the email in router state (so it stays out of the URL and history):
// "Sign in instead?" for an address that already has an account, and "account-ready" when the
// wizard ends without signing the person in.
interface LoginHandover {
  email?: unknown
  notice?: unknown
}

interface Failure {
  message: string
  fields: { email?: string; password?: string }
}

function describeFailure(error: unknown): Failure {
  const info = parseApiError(error)
  if (info.status === 401) return { message: WRONG_CREDENTIALS, fields: {} }
  const fields = { email: info.fields.email, password: info.fields.password }
  // Field problems (422) are shown under their fields; the banner is only for what has no field.
  return { message: fields.email || fields.password ? '' : info.message, fields }
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))
  const handover = (useLocation().state ?? {}) as LoginHandover
  const handedEmail = typeof handover.email === 'string' ? handover.email : ''
  const accountReady = handover.notice === 'account-ready'

  const [email, setEmail] = useState(handedEmail)
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [tried, setTried] = useState(false)
  const passwordRef = useRef<HTMLInputElement>(null)

  const signIn = useMutation({
    mutationFn: () => login(email.trim(), password, remember),
    onSuccess: (token) => {
      setToken(token, remember)
      navigate(redirect ?? paths.dashboard, { replace: true })
    },
  })

  // Wrong email or password is most often a mistyped password: put the cursor back there, ready to retype.
  // (In an effect, because the field is disabled until the request has finished.)
  const wrongCredentials = !signIn.isPending && parseApiError(signIn.error).status === 401
  useEffect(() => {
    if (!wrongCredentials) return
    passwordRef.current?.focus()
    passwordRef.current?.select()
  }, [wrongCredentials, signIn.failureCount])

  const failure = signIn.error ? describeFailure(signIn.error) : null
  const emailError = tried && !EMAIL_RE.test(email.trim()) ? 'Enter a valid email address' : (failure?.fields.email ?? '')
  const passwordError = tried && !password ? 'Enter your password' : (failure?.fields.password ?? '')
  const busy = signIn.isPending

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!EMAIL_RE.test(email.trim()) || !password || busy) return
    signIn.mutate()
  }

  // Typing again clears the last server error, so it never sits next to a corrected value.
  const edit = (set: (value: string) => void) => (value: string) => {
    set(value)
    if (signIn.isError) signIn.reset()
  }

  return (
    <AuthSplitLayout
      brandTitle="Manage your projects with ease"
      brandText="Streamline your workflow, collaborate with your team, and deliver projects on time with our powerful task management platform."
    >
      <h1 className="auth-title">Welcome back</h1>
      <p className="auth-sub">Enter your credentials to access your account</p>

      {failure?.message ? (
        <div className="auth-alert is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{failure.message}</span>
        </div>
      ) : accountReady ? (
        <div className="auth-alert is-info" role="status">
          <i className="bi bi-check-circle" aria-hidden="true" />
          <span>Your account is ready. Sign in to continue.</span>
        </div>
      ) : (
        redirect && (
          <div className="auth-alert is-info" role="status">
            <i className="bi bi-info-circle" aria-hidden="true" />
            <span>Sign in to continue to that page.</span>
          </div>
        )
      )}

      <Form noValidate onSubmit={onSubmit} aria-busy={busy}>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <Form.Control
            id="email"
            type="email"
            autoComplete="username"
            autoFocus={!handedEmail}
            placeholder="you@example.com"
            value={email}
            isInvalid={!!emailError}
            aria-describedby={emailError ? 'email-error' : undefined}
            disabled={busy}
            onChange={(e) => edit(setEmail)(e.target.value)}
          />
          <Form.Control.Feedback id="email-error" type="invalid">
            {emailError}
          </Form.Control.Feedback>
        </div>

        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={edit(setPassword)}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={passwordError}
          disabled={busy}
          inputRef={passwordRef}
          autoFocus={!!handedEmail}
        />

        <div className="auth-row">
          <Form.Check
            type="checkbox"
            id="remember"
            label="Remember me"
            checked={remember}
            disabled={busy}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <Link to={paths.forgotPassword} className="auth-link">
            Forgot password?
          </Link>
        </div>

        <button className="auth-btn" type="submit" disabled={busy}>
          {busy ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </Form>

      <SocialButtons />

      <p className="auth-foot">
        Don&rsquo;t have an account? <Link to="/auth/signup">Sign up</Link>
      </p>
    </AuthSplitLayout>
  )
}
