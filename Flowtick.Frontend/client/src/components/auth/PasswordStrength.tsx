import { cx } from '../../lib/format'
import { passwordRules } from '../../lib/passwordRules'
import '../../pages/auth/password.css'

const strengthLabel = ['Weak', 'Weak', 'Weak', 'Medium', 'Strong']

// Strength meter and the four rule checks, shared by Sign up (account step) and Reset password.
export function PasswordStrength({ password }: { password: string }) {
  const passed = passwordRules.filter((r) => r.test(password)).length
  return (
    <>
      <div className="pw-meter" aria-live="polite">
        <div className="pw-meter__bar" aria-hidden="true">
          <span className={cx('pw-meter__fill', `is-${passed}`)} />
        </div>
        <span className="pw-meter__label">{password === '' ? 'Strength' : strengthLabel[passed]}</span>
      </div>

      <ul className="pw-rules" aria-label="Password must contain">
        {passwordRules.map((r) => {
          const ok = r.test(password)
          return (
            <li key={r.id} className={cx(ok && 'is-ok')}>
              <i className={`bi ${ok ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" /> {r.label}
            </li>
          )
        })}
      </ul>
    </>
  )
}
