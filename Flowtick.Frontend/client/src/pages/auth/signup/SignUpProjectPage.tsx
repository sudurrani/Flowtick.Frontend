import { useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { AuthSplitLayout } from '../../../components/auth/AuthSplitLayout'
import { StepProgress } from '../../../components/auth/StepProgress'
import { useSignUp } from './signUpContext'

const KEY_RE = /^[A-Z0-9]{2,10}$/

// Suggest a key from the project name: initials of each word, or the first letters of a single word.
function suggestKey(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const raw = words.length > 1 ? words.map((w) => w[0]).join('') : (words[0] ?? '')
  return raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 10)
}

export default function SignUpProjectPage() {
  const { reset } = useSignUp()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [key, setKey] = useState('')
  const [keyTouched, setKeyTouched] = useState(false)
  const [description, setDescription] = useState('')
  const [tried, setTried] = useState(false)

  const nameError = tried && !name.trim() ? 'Enter a project name' : ''
  const keyError = tried && !KEY_RE.test(key) ? 'Use 2 to 10 letters or numbers' : ''

  const onName = (value: string) => {
    setName(value)
    if (!keyTouched) setKey(suggestKey(value))
  }

  const finish = () => {
    reset()
    navigate('/dashboard')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!name.trim() || !KEY_RE.test(key)) return
    // TODO (Step 4): POST flowtick/projects with { name, key, description, template: 'scrum' }.
    finish()
  }

  return (
    <AuthSplitLayout
      brandTitle="Create your project and get started"
      brandText="Set up your first project in under a minute. You can invite your team and add boards right after."
      quote={{
        text: 'Flowtick replaced three different tools for us. Our team went from chaotic email threads to clean, focused sprints in under a week.',
        name: 'Aman Ullah Aman',
        role: 'Engineering Manager, Tech4Tech',
      }}
    >
      <StepProgress current={4} />
      <h1 className="auth-title">Create your first project</h1>
      <p className="auth-sub">Projects hold your boards, backlog and tasks.</p>

      <Form noValidate onSubmit={onSubmit}>
        <div className="auth-field">
          <label htmlFor="project">Project name</label>
          <Form.Control id="project" autoFocus placeholder="e.g. Marketing website" value={name} isInvalid={!!nameError} onChange={(e) => onName(e.target.value)} />
          <Form.Control.Feedback type="invalid">{nameError}</Form.Control.Feedback>
          <div className="hint">Choose a name that describes what your team will work on</div>
        </div>

        <div className="auth-field">
          <label htmlFor="projectKey">Project key</label>
          <Form.Control
            id="projectKey"
            placeholder="e.g. MKT"
            maxLength={10}
            value={key}
            isInvalid={!!keyError}
            style={{ textTransform: 'uppercase', fontFamily: 'var(--ft-mono)' }}
            onChange={(e) => {
              setKeyTouched(true)
              setKey(e.target.value.toUpperCase())
            }}
          />
          <Form.Control.Feedback type="invalid">{keyError}</Form.Control.Feedback>
          <div className="hint">A short identifier for your project (2-10 characters)</div>
        </div>

        <div className="auth-field">
          <label>Template</label>
          <div className="auth-template">
            <span className="ic"><i className="bi bi-lightning-charge" /></span>
            <span>
              <b>Scrum</b>
              <small>Plan sprints, manage a backlog and track velocity.</small>
            </span>
            <i className="bi bi-check-circle-fill check" />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="projectDesc">Description <span className="text-secondary fw-normal">(optional)</span></label>
          <Form.Control id="projectDesc" as="textarea" rows={3} placeholder="What is this project about?" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <button className="auth-btn" type="submit">Create project</button>
      </Form>

      <p className="auth-foot">
        <Link to="/dashboard" onClick={reset}>I&rsquo;ll do this later</Link>
      </p>
    </AuthSplitLayout>
  )
}
