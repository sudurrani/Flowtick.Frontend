import { useState, type FormEvent } from 'react'
import { useShell } from '../../components/shell/shellContext'
import { AppToast } from '../../components/ui/AppToast'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { cx } from '../../lib/format'
import './profile.css'

// Colours offered for the avatar. The first is the legacy default (#0D9488 teal).
const swatches = ['#0d9488', '#0f766e', '#0891b2', '#2563eb', '#6366f1', '#8b5cf6', '#ec4899', '#dc2626', '#f59e0b', '#10b981', '#64748b', '#0f172a']

const HEX = /^#[0-9a-f]{6}$/i
const MAX_NAME = 100

// TODO (Step 4): load with GET flowtick/user/profile and save with PUT flowtick/user/profile/{userId}
// (body: fullName, colorCode; 204 on success). The user id comes from the JWT nameidentifier claim.
// After saving, the sidebar and user menu must show the new name and colour too.
const SAVED_COLOR = '#0d9488'

// Replaces User/Profile. Design only: Save keeps the values on this page until it is reloaded.
export default function ProfilePage() {
  const { user } = useShell()
  const [saved, setSaved] = useState({ fullName: user.name, colorCode: SAVED_COLOR })
  const [fullName, setFullName] = useState(saved.fullName)
  const [colorCode, setColorCode] = useState(saved.colorCode)
  const [touched, setTouched] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const trimmed = fullName.trim()
  const nameError = trimmed === '' ? 'Enter your full name.' : trimmed.length > MAX_NAME ? `Keep it under ${MAX_NAME} characters.` : null
  const dirty = trimmed !== saved.fullName || colorCode.toLowerCase() !== saved.colorCode.toLowerCase()
  const showError = touched && nameError !== null

  function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (nameError || !HEX.test(colorCode)) return
    setSaved({ fullName: trimmed, colorCode })
    setFullName(trimmed)
    setToast('Profile saved')
  }

  function reset() {
    setFullName(saved.fullName)
    setColorCode(saved.colorCode)
    setTouched(false)
  }

  return (
    <div className="pf">
      <h1 className="pf-heading">My profile</h1>

      <Card id="pf-card" title="Personal details" className="pf-card">
        <div className="pf-who">
          <Avatar name={trimmed || user.name} color={colorCode} size={56} />
          <div className="pf-who__text">
            <div className="pf-who__name">{trimmed || 'Your name'}</div>
            <div className="pf-who__sub">{user.title}</div>
          </div>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="pf-field">
            <label htmlFor="pf-email">Email</label>
            <div className="pf-locked">
              <input id="pf-email" type="email" className="form-control" value={user.email} readOnly aria-describedby="pf-email-hint" />
              <i className="bi bi-lock" aria-hidden="true" />
            </div>
            <p className="pf-hint" id="pf-email-hint">Your email is your sign-in and cannot be changed here.</p>
          </div>

          <div className="pf-field">
            <label htmlFor="pf-name">Full name</label>
            <input
              id="pf-name"
              type="text"
              className={cx('form-control', showError && 'is-invalid')}
              value={fullName}
              maxLength={MAX_NAME + 20}
              autoComplete="name"
              aria-invalid={showError}
              aria-describedby={showError ? 'pf-name-error' : undefined}
              onChange={(e) => setFullName(e.target.value)}
              onBlur={() => setTouched(true)}
            />
            {showError && (
              <p className="pf-error" id="pf-name-error" role="alert">
                {nameError}
              </p>
            )}
          </div>

          <div className="pf-field">
            <span className="pf-label" id="pf-color-label">Avatar colour</span>
            <div className="pf-colors">
              <div className="pf-swatches" role="radiogroup" aria-labelledby="pf-color-label">
                {swatches.map((c) => {
                  const on = colorCode.toLowerCase() === c
                  return (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={c}
                      title={c}
                      className={cx('pf-swatch', on && 'is-on')}
                      style={{ background: c }}
                      onClick={() => setColorCode(c)}
                    >
                      {on && <i className="bi bi-check-lg" aria-hidden="true" />}
                    </button>
                  )
                })}
              </div>
              <label className="pf-custom" title="Pick any colour">
                <input type="color" value={HEX.test(colorCode) ? colorCode : '#0d9488'} onChange={(e) => setColorCode(e.target.value)} aria-label="Custom avatar colour" />
                <span className="pf-custom__code">{colorCode.toUpperCase()}</span>
              </label>
            </div>
            <p className="pf-hint">Shown behind your initials wherever your avatar appears: tasks, boards and the team list.</p>
          </div>

          <div className="pf-actions">
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={!dirty} onClick={reset}>
              Reset
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={!dirty}>
              <i className="bi bi-floppy" aria-hidden="true" /> Save changes
            </button>
          </div>
        </form>
      </Card>

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
