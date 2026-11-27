import { useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { register } from '../../../api/signup'
import { AuthSplitLayout } from '../../../components/auth/AuthSplitLayout'
import { PasswordField } from '../../../components/auth/PasswordField'
import { PasswordStrength } from '../../../components/auth/PasswordStrength'
import { StepProgress } from '../../../components/auth/StepProgress'
import { parseApiError } from '../../../lib/apiError'
import { isStrongPassword } from '../../../lib/passwordRules'
import { paths } from '../../../routes/paths'
import { invitationHref } from '../../../types/signup'
import { useSignUp } from './signUpContext'

export default function SignUpAccountPage() {
  const { state, advance, getPassword, setPassword: keepPassword, finish } = useSignUp()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState(state.fullName)
  // Component state and the wizard's memory only: the password is never written to storage.
  const [password, setPassword] = useState(getPassword)
  const [tried, setTried] = useState(false)

  const create = useMutation({
    mutationFn: () =>
      register({ email: state.email, code: state.code, fullName: fullName.trim(), password, userWorkTypeId: null, userWorkTypeRoleId: null }),
    onSuccess: () => {
      // From an invitation: like the legacy app, skip work type and project and go back to join.
      if (state.invite) {
        const back = invitationHref(state.invite)
        finish()
        navigate(back, { replace: true, state: { accountCreated: true } })
        return
      }
      keepPassword(password)
      advance(3, { fullName: fullName.trim() })
      navigate('/auth/signup/work-type')
    },
  })

  const failure = create.error ? parseApiError(create.error) : null
  const serverName = failure?.fields.fullname ?? ''
  const serverPassword = failure?.fields.password ?? ''
  const banner = failure && !serverName && !serverPassword ? failure.message : ''
  const nameError = tried && !fullName.trim() ? 'Enter your full name' : serverName
  const passwordError = tried && !isStrongPassword(password) ? 'The password must meet all four rules below' : serverPassword
  const busy = create.isPending

  // A wizard saved before the code was kept (or cleared storage) has no code to register with.
  if (!state.code) return <Navigate to="/auth/signup/verify" replace />

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!fullName.trim() || !isStrongPassword(password) || busy) return
    create.mutate()
  }

  const edit = (set: (value: string) => void) => (value: string) => {
    set(value)
    if (create.isError) create.reset()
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

      {banner && (
        <div className="auth-alert is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{banner}</span>
        </div>
      )}

      <Form noValidate onSubmit={onSubmit} aria-busy={busy}>
        <div className="auth-field">
          <label htmlFor="fullName">Full name</label>
          <Form.Control
            id="fullName"
            autoComplete="name"
            autoFocus
            placeholder="Enter your full name"
            value={fullName}
            isInvalid={!!nameError}
            aria-describedby={nameError ? 'fullName-error' : undefined}
            disabled={busy}
            onChange={(e) => edit(setFullName)(e.target.value)}
          />
          <Form.Control.Feedback id="fullName-error" type="invalid">
            {nameError}
          </Form.Control.Feedback>
        </div>

        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={edit(setPassword)}
          placeholder="Create a password"
          autoComplete="new-password"
          error={passwordError}
          disabled={busy}
        />
        <PasswordStrength password={password} />

        <p className="auth-fine" style={{ marginTop: 0, marginBottom: 20 }}>
          By signing up, you agree to our <a href="#">Terms of Service</a> and acknowledge the{' '}
          <a href="#">Privacy Policy</a>.
        </p>

        <button className="auth-btn" type="submit" disabled={busy}>
          {busy ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              Creating your account…
            </>
          ) : (
            'Continue'
          )}
        </button>
      </Form>

      <p className="auth-foot">
        Already have an account? <Link to={paths.login}>Sign in</Link>
      </p>
    </AuthSplitLayout>
  )
}
