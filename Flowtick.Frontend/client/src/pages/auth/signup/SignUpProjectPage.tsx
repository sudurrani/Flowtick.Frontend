import { useState, type FormEvent } from 'react'
import { Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { login } from '../../../api/auth'
import { createFirstProject, type ProjectTemplate } from '../../../api/signup'
import { AuthSplitLayout } from '../../../components/auth/AuthSplitLayout'
import { StepProgress } from '../../../components/auth/StepProgress'
import { parseApiError } from '../../../lib/apiError'
import { setToken } from '../../../lib/auth'
import { paths } from '../../../routes/paths'
import { useSignUp } from './signUpContext'

const templates: { id: ProjectTemplate; icon: string; name: string; text: string }[] = [
  { id: 'kanban', icon: 'bi-kanban', name: 'Kanban', text: 'Visualise work on a board and keep it flowing.' },
  { id: 'scrum', icon: 'bi-lightning-charge', name: 'Scrum', text: 'Plan sprints, manage a backlog and track velocity.' },
]

const KEY_RE = /^[A-Z0-9]{2,10}$/

// Suggest a key from the project name: initials of each word ("Marketing Website" -> MW), or the first
// 3 letters of a single word ("Marketing" -> MAR). Short keys keep task codes readable (MAR-12).
function suggestKey(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, ''))
    .filter(Boolean)
  const raw = words.length > 1 ? words.map((w) => w[0]).join('') : (words[0] ?? '').slice(0, 3)
  return raw.toUpperCase().slice(0, 10)
}

// The gateway takes the name, the key, the email and the board type, and answers with the first access token:
// creating the project is what signs the new person in (legacy project.js). Description is not collected here
// (the API does not take it on this call); it can be set later in Project settings.
// The session starts without "Remember me" (sessionStorage), the safer default for a brand-new sign-in.
export default function SignUpProjectPage() {
  const { state, getPassword, finish } = useSignUp()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [key, setKey] = useState('')
  const [keyTouched, setKeyTouched] = useState(false)
  const [template, setTemplate] = useState<ProjectTemplate>('kanban')
  const [tried, setTried] = useState(false)

  const signedIn = (token: string) => {
    finish()
    setToken(token, false)
    navigate(paths.dashboard, { replace: true })
  }

  // Nothing to sign in with (the page was refreshed, so the password is gone) or sign-in failed:
  // the account exists, so send the person to Sign in with their email filled in.
  const toSignIn = () => {
    const email = state.email
    finish()
    navigate(paths.login, { replace: true, state: { email, notice: 'account-ready' } })
  }

  const create = useMutation({
    mutationFn: () => createFirstProject(name.trim(), key, state.email, template),
    onSuccess: signedIn,
  })

  const later = useMutation({
    mutationFn: () => login(state.email, getPassword(), false),
    onSuccess: signedIn,
    onError: toSignIn,
  })

  const failure = create.error ? parseApiError(create.error) : null
  const serverName = failure?.fields.name ?? ''
  const serverKey = failure?.fields.key ?? ''
  const nameError = tried && !name.trim() ? 'Enter a project name' : serverName
  const keyError = tried && !KEY_RE.test(key) ? 'Use 2 to 10 letters or numbers' : serverKey
  const busy = create.isPending || later.isPending

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!name.trim() || !KEY_RE.test(key) || busy) return
    create.mutate()
  }

  const onName = (value: string) => {
    setName(value)
    if (!keyTouched) setKey(suggestKey(value))
    if (create.isError) create.reset()
  }

  const onLater = () => {
    if (busy) return
    if (getPassword()) later.mutate()
    else toSignIn()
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

      {failure && !serverName && !serverKey && (
        <div className="auth-alert is-error" role="alert">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          <span>{failure.message}</span>
        </div>
      )}

      <Form noValidate onSubmit={onSubmit} aria-busy={busy}>
        <div className="auth-fieldrow">
          <div className="auth-field">
            <label htmlFor="project">Project name</label>
            <Form.Control
              id="project"
              autoFocus
              placeholder="e.g. Marketing website"
              value={name}
              isInvalid={!!nameError}
              aria-describedby={nameError ? 'project-error' : 'project-hint'}
              disabled={busy}
              onChange={(e) => onName(e.target.value)}
            />
            <Form.Control.Feedback id="project-error" type="invalid">
              {nameError}
            </Form.Control.Feedback>
          </div>

          <div className="auth-field">
            <label htmlFor="projectKey">Key</label>
            <Form.Control
              id="projectKey"
              placeholder="MKT"
              maxLength={10}
              value={key}
              isInvalid={!!keyError}
              aria-describedby={keyError ? 'projectKey-error' : 'project-hint'}
              disabled={busy}
              style={{ fontFamily: 'var(--ft-mono)' }}
              onChange={(e) => {
                setKeyTouched(true)
                setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                if (create.isError) create.reset()
              }}
            />
            <Form.Control.Feedback id="projectKey-error" type="invalid">
              {keyError}
            </Form.Control.Feedback>
          </div>
        </div>
        <div id="project-hint" className="hint">
          The key starts every task code, e.g. {key || 'MKT'}-12. It cannot be changed later.
        </div>

        <div className="auth-field">
          <span className="auth-label" id="template-label">Template</span>
          <div className="auth-options auth-options--two" role="radiogroup" aria-labelledby="template-label">
            {templates.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                className="auth-option"
                aria-checked={template === t.id}
                disabled={busy}
                onClick={() => setTemplate(t.id)}
              >
                <span className="auth-option__ic">
                  <i className={`bi ${t.icon}`} aria-hidden="true" />
                </span>
                <span className="auth-option__text">
                  <b>{t.name}</b>
                  <small>{t.text}</small>
                </span>
                <i className="bi bi-check-circle-fill auth-option__check" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <button className="auth-btn" type="submit" disabled={busy}>
          {create.isPending ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              Creating project…
            </>
          ) : (
            'Create project'
          )}
        </button>
      </Form>

      <p className="auth-foot">
        <button type="button" className="auth-linkbtn" disabled={busy} onClick={onLater}>
          {later.isPending ? 'Signing you in…' : 'I’ll do this later'}
        </button>
      </p>
    </AuthSplitLayout>
  )
}
