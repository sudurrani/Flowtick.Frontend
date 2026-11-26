import { useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { AuthSplitLayout } from '../../../components/auth/AuthSplitLayout'
import { SocialButtons } from '../../../components/auth/SocialButtons'
import { StepProgress } from '../../../components/auth/StepProgress'
import { useSignUp } from './signUpContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUpEmailPage() {
  const { state, advance } = useSignUp()
  const navigate = useNavigate()
  const [email, setEmail] = useState(state.email)
  const [tried, setTried] = useState(false)
  const error = tried && !EMAIL_RE.test(email) ? 'Enter a valid email address' : ''

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!EMAIL_RE.test(email)) return
    // TODO (Step 4): POST flowtick/email/verification to send the code.
    advance(1, { email: email.trim() })
    navigate('/auth/signup/verify')
  }

  return (
    <AuthSplitLayout
      brandTitle="Manage your projects with ease"
      brandText="Streamline your workflow, collaborate with your team, and deliver projects on time with our powerful task management platform."
    >
      <StepProgress current={0} />
      <h1 className="auth-title">Get started with Flowtick</h1>
      <p className="auth-sub">Free to start. No credit card required.</p>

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
            isInvalid={!!error}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
        </div>
        <button className="auth-btn" type="submit">Sign up</button>
      </Form>

      <SocialButtons dividerLabel="Or sign up with" verb="Sign up with" />

      <p className="auth-foot">
        Already have an account? <Link to="/auth/login">Sign in</Link>
      </p>
    </AuthSplitLayout>
  )
}
