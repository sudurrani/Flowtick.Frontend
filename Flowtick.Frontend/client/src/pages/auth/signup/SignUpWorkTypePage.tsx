import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthCenterLayout } from '../../../components/auth/AuthCenterLayout'
import { StepProgress } from '../../../components/auth/StepProgress'
import { useSignUp } from './signUpContext'

// Static for the design phase. In Step 4 these come from GET flowtick/work/types.
const workTypes = [
  { value: 'software development', icon: 'code-slash' },
  { value: 'it support', icon: 'headset' },
  { value: 'design', icon: 'palette' },
  { value: 'customer service', icon: 'chat-dots' },
  { value: 'hr', icon: 'people' },
  { value: 'marketing', icon: 'megaphone' },
  { value: 'operations', icon: 'gear' },
  { value: 'sales', icon: 'graph-up-arrow' },
  { value: 'finance', icon: 'cash-coin' },
  { value: 'other or personal', icon: 'person' },
]

export default function SignUpWorkTypePage() {
  const { state, advance } = useSignUp()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string | null>(state.workType)

  const next = (workType: string | null) => {
    // TODO (Step 4): save the choice, then load the roles for it (flowtick/work-type/roles/{id}).
    advance(4, { workType })
    navigate('/auth/signup/project')
  }

  return (
    <AuthCenterLayout wide>
      <StepProgress current={3} />
      <h1 className="auth-title">What kind of work do you do?</h1>
      <p className="auth-sub">This will help us personalize your Flowtick experience.</p>

      <div className="auth-worktypes" role="group" aria-label="Type of work">
        {workTypes.map((w) => (
          <button
            key={w.value}
            type="button"
            className="auth-worktype"
            aria-pressed={selected === w.value}
            onClick={() => setSelected(w.value)}
          >
            <i className={`bi bi-${w.icon}`} />
            {w.value}
          </button>
        ))}
      </div>

      <div className="auth-actions">
        <button type="button" className="auth-btn ghost" onClick={() => next(null)}>Skip</button>
        <button type="button" className="auth-btn" disabled={!selected} onClick={() => next(selected)}>Continue</button>
      </div>
    </AuthCenterLayout>
  )
}
