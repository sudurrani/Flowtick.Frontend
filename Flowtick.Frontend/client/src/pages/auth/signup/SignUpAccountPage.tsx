import { useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { AuthSplitLayout } from '../../../components/auth/AuthSplitLayout'
import { PasswordField } from '../../../components/auth/PasswordField'
import { StepProgress } from '../../../components/auth/StepProgress'
import { useSignUp } from './signUpContext'

export default function SignUpAccountPage() {
  const { state, advance } = useSignUp()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState(state.fullName)
  // Kept in component state only: the password is never written to storage.
  const [password, setPassword] = useState('')
  const [tried, setTried] = useState(false)

  const nameError = tried && !fullName.trim() ? 'Enter your full name' : ''
  const passwordError = tried && !password ? 'Choose a password' : ''

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!fullName.trim() || !password) return
    // TODO (Step 4): POST flowtick/auth/register with { email, fullName, password }.
    advance(3, { fullName: fullName.trim() })
    navigate('/auth/signup/work-type')
  }

  return (
    <AuthSplitLayout
      brandTitle="You're almost there"
      brandText="Add a few details so your teammates know who you are. You can change them any time from your profile."
    >
      <StepProgress current={2} />
      <h1 className="auth-title">Add your account details</h1>
      <p className="auth-sub">
        You&rsquo;re signing up as <strong>{state.email}</strong>
      </p>

      <Form noValidate onSubmit={onSubmit}>
        <div className="auth-field">
          <label htmlFor="fullName">Full name</label>
          <Form.Control
            id="fullName"
            autoComplete="name"
            autoFocus
            placeholder="Enter your full name"
            value={fullName}
            isInvalid={!!nameError}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Form.Control.Feedback type="invalid">{nameError}</Form.Control.Feedback>
        </div>

        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="Create a password"
          autoComplete="new-password"
          error={passwordError}
        />

        <p className="auth-fine" style={{ marginTop: 0, marginBottom: 20 }}>
          By signing up, you agree to our <a href="#">Terms of Service</a> and acknowledge the{' '}
          <a href="#">Privacy Policy</a>.
        </p>

        <button className="auth-btn" type="submit">Continue</button>
      </Form>

      <p className="auth-foot">
        Already have an account? <Link to="/auth/login">Sign in</Link>
      </p>
    </AuthSplitLayout>
  )
}
