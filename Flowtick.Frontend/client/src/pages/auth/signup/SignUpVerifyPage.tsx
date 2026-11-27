import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { sendVerificationCode, verifyCode } from '../../../api/signup'
import { AuthCenterLayout } from '../../../components/auth/AuthCenterLayout'
import { OtpInput } from '../../../components/auth/OtpInput'
import { StepProgress } from '../../../components/auth/StepProgress'
import { parseApiError } from '../../../lib/apiError'
import { useSignUp } from './signUpContext'

const RESEND_SECONDS = 30
const CODE_LENGTH = 6
const WRONG_CODE = 'That code is incorrect or has expired. Check the email, or send a new code.'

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

  const verify = useMutation({
    mutationFn: (value: string) => verifyCode(state.email, value),
    onSuccess: (_, value) => {
      advance(2, { code: value })
      navigate('/auth/signup/account')
    },
    // A wrong code is usually retyped from scratch.
    onError: () => setCode(''),
  })

  const resend = useMutation({
    mutationFn: () => sendVerificationCode(state.email),
    onSuccess: () => setSeconds(RESEND_SECONDS),
  })

  const verifyError = verify.error ? parseApiError(verify.error) : null
  const message = verifyError ? (verifyError.status === 404 || verifyError.status === 409 ? WRONG_CODE : verifyError.message) : resend.error ? parseApiError(resend.error).message : ''
  const busy = verify.isPending

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (code.length !== CODE_LENGTH || busy) return
    verify.mutate(code)
  }

  const onCode = (value: string) => {
    setCode(value)
    if (verify.isError) verify.reset()
    if (resend.isSuccess || resend.isError) resend.reset()
  }

  const onResend = () => {
    setCode('')
    verify.reset()
    resend.mutate()
  }

  return (
    <AuthCenterLayout>
      <StepProgress current={1} />
      <div className="auth-icon-badge"><i className="bi bi-envelope-check" /></div>
      <h1 className="auth-title">Verify your email</h1>
      <p className="auth-sub">
        We sent a {CODE_LENGTH}-digit code to <strong>{state.email}</strong>. Enter it below to continue.
      </p>

      {message ? (
        <div className="auth-alert is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{message}</span>
        </div>
      ) : (
        resend.isSuccess && (
          <div className="auth-alert is-info" role="status">
            <i className="bi bi-envelope-check" aria-hidden="true" />
            <span>We sent a new code. It replaces the previous one.</span>
          </div>
        )
      )}

      <form onSubmit={onSubmit} noValidate aria-busy={busy}>
        <OtpInput value={code} onChange={onCode} length={CODE_LENGTH} invalid={!!verifyError} />
        <button className="auth-btn" type="submit" disabled={code.length !== CODE_LENGTH || busy}>
          {busy ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              Verifying…
            </>
          ) : (
            'Verify email'
          )}
        </button>
      </form>

      <div className="auth-resend">
        Didn&rsquo;t get it? Check your spam folder, or{' '}
        <button type="button" onClick={onResend} disabled={seconds > 0 || resend.isPending}>
          {resend.isPending ? 'Sending…' : seconds > 0 ? `resend the code in ${seconds}s` : 'resend the code'}
        </button>
      </div>
      <p className="auth-foot">
        <Link to="/auth/signup">Use a different email</Link>
      </p>
    </AuthCenterLayout>
  )
}
