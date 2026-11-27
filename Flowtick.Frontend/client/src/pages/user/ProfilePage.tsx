import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProfile, type Profile } from '../../api/user'
import { useShell } from '../../components/shell/shellContext'
import { ErrorPanel, LoadingPanel } from '../../components/ui/StatePanel'
import { queryKeys, useProfile } from '../../hooks/queries'
import { parseApiError } from '../../lib/apiError'
import { AppToast } from '../../components/ui/AppToast'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { cx } from '../../lib/format'
import './profile.css'

// Colours offered for the avatar. The first is the legacy default (#0D9488 teal).
const swatches = ['#0d9488', '#0f766e', '#0891b2', '#2563eb', '#6366f1', '#8b5cf6', '#ec4899', '#dc2626', '#f59e0b', '#10b981', '#64748b', '#0f172a']

const HEX = /^#[0-9a-f]{6}$/i
const MAX_NAME = 100

const DEFAULT_COLOR = '#0d9488'

// Replaces User/Profile. GET flowtick/user/profile loads it; PUT flowtick/user/profile/{userId} { fullName, colorCode }
// saves it (204). The profile query is shared with the shell, so the sidebar and user menu update after saving.
export default function ProfilePage() {
  const profile = useProfile()
  if (!profile.isSuccess) {
    return (
      <div className="pf">
        <h1 className="pf-heading">My profile</h1>
        {profile.isError ? <ErrorPanel error={profile.error} onRetry={() => void profile.refetch()} /> : <LoadingPanel />}
      </div>
    )
  }
  return <ProfileForm profile={profile.data} />
}

function ProfileForm({ profile }: { profile: Profile }) {
  const { user } = useShell()
  const queryClient = useQueryClient()
  const startColor = HEX.test(profile.colorCode) ? profile.colorCode : DEFAULT_COLOR
  const [saved, setSaved] = useState({ fullName: profile.fullName, colorCode: startColor })
  const [fullName, setFullName] = useState(saved.fullName)
  const [colorCode, setColorCode] = useState(saved.colorCode)
  const [touched, setTouched] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const trimmed = fullName.trim()
  const nameError = trimmed === '' ? 'Enter your full name.' : trimmed.length > MAX_NAME ? `Keep it under ${MAX_NAME} characters.` : null
  const dirty = trimmed !== saved.fullName || colorCode.toLowerCase() !== saved.colorCode.toLowerCase()
  const showError = touched && nameError !== null

  const save = useMutation({
    mutationFn: () => updateProfile(profile.id, { fullName: trimmed, colorCode }),
    onSuccess: () => {
      setSaved({ fullName: trimmed, colorCode })
      setFullName(trimmed)
      queryClient.setQueryData<Profile>(queryKeys.profile, (p) => (p ? { ...p, fullName: trimmed, colorCode } : p))
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile })
      setToast('Profile saved')
    },
    onError: (err) => setToast(`Not saved: ${parseApiError(err).message}`),
  })

  function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (nameError || !HEX.test(colorCode) || save.isPending) return
    save.mutate()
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
            <div className="pf-who__sub">{profile.email}</div>
          </div>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="pf-field">
            <label htmlFor="pf-email">Email</label>
            <div className="pf-locked">
              <input id="pf-email" type="email" className="form-control" value={profile.email || user.email} readOnly aria-describedby="pf-email-hint" />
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
            <button type="submit" className="btn btn-primary btn-sm" disabled={!dirty || save.isPending}>
              <i className="bi bi-floppy" aria-hidden="true" /> Save changes
            </button>
          </div>
        </form>
      </Card>

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}
