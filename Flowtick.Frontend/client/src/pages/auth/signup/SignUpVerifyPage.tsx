import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCenterLayout } from '../../../components/auth/AuthCenterLayout'
import { OtpInput } from '../../../components/auth/OtpInput'
import { StepProgress } from '../../../components/auth/StepProgress'
import { useSignUp } from './signUpContext'

const RESEND_SECONDS = 30
const CODE_LENGTH = 6

export default function SignUpVerifyPage() {
  const { state, advance } = useSignUp()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [seconds, setSeconds] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (seconds <= 0) return
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [seconds])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (code.length !== CODE_LENGTH) return
    // TODO (Step 4): POST flowtick/email-code/verification with { email, code }.
    advance(2)
    navigate('/auth/signup/account')
  }

  const resend = () => {
    // TODO (Step 4): re-send the code.
    setCode('')
    setSeconds(RESEND_SECONDS)
  }

  return (
    <AuthCenterLayout>
      <StepProgress current={1} />
      <div className="auth-icon-badge"><i className="bi bi-envelope-check" /></div>
      <h1 className="auth-title">Verify your email</h1>
      <p className="auth-sub">
        We sent a {CODE_LENGTH}-digit code to <strong>{state.email}</strong>. Enter it below to continue.
      </p>

      <form onSubmit={onSubmit} noValidate>
        <OtpInput value={code} onChange={setCode} length={CODE_LENGTH} />
        <button className="auth-btn" type="submit" disabled={code.length !== CODE_LENGTH}>
          Verify email
        </button>
      </form>

      <div className="auth-resend">
        Didn&rsquo;t get it?{' '}
        <button type="button" onClick={resend} disabled={seconds > 0}>
          {seconds > 0 ? `Resend code in ${seconds}s` : 'Resend code'}
        </button>
      </div>
      <p className="auth-foot">
        <Link to="/auth/signup">Use a different email</Link>
      </p>
    </AuthCenterLayout>
  )
}
