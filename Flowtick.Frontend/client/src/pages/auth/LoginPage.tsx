import { useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { AuthSplitLayout } from '../../components/auth/AuthSplitLayout'
import { PasswordField } from '../../components/auth/PasswordField'
import { SocialButtons } from '../../components/auth/SocialButtons'
import { paths } from '../../routes/paths'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tried, setTried] = useState(false)

  const emailError = tried && !EMAIL_RE.test(email) ? 'Enter a valid email address' : ''
  const passwordError = tried && !password ? 'Enter your password' : ''

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!EMAIL_RE.test(email) || !password) return
    // TODO (Step 4): POST flowtick/auth/login, store the token and go to /dashboard.
  }

  return (
    <AuthSplitLayout
      brandTitle="Manage your projects with ease"
      brandText="Streamline your workflow, collaborate with your team, and deliver projects on time with our powerful task management platform."
    >
      <h1 className="auth-title">Welcome back</h1>
      <p className="auth-sub">Enter your credentials to access your account</p>

      <Form noValidate onSubmit={onSubmit}>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <Form.Control
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="you@example.com"
            value={email}
            isInvalid={!!emailError}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Form.Control.Feedback type="invalid">{emailError}</Form.Control.Feedback>
        </div>

        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={passwordError}
        />

        <div className="auth-row">
          <Form.Check type="checkbox" id="remember" label="Remember me" />
          <Link to={paths.forgotPassword} className="auth-link">Forgot password?</Link>
        </div>

        <button className="auth-btn" type="submit">Sign in</button>
      </Form>

      <SocialButtons />

      <p className="auth-foot">
        Don&rsquo;t have an account? <Link to="/auth/signup">Sign up</Link>
      </p>
    </AuthSplitLayout>
  )
}
