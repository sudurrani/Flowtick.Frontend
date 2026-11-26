import { SIGNUP_STEPS } from '../../types/signup'

// `current` is 0-based.
export function StepProgress({ current }: { current: number }) {
  return (
    <ol className="auth-steps" aria-label={`Step ${current + 1} of ${SIGNUP_STEPS.length}`}>
      {SIGNUP_STEPS.map((label, i) => (
        <li key={label} className={i < current ? 'done' : i === current ? 'on' : ''} aria-current={i === current ? 'step' : undefined}>
          <span className="dot">{i < current ? <i className="bi bi-check-lg" /> : i + 1}</span>
          <span className="lbl">{label}</span>
        </li>
      ))}
    </ol>
  )
}
