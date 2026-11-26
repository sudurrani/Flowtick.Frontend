import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button, Modal } from 'react-bootstrap'
import { cx } from '../../lib/format'
import { getMockMembers, mockRoles } from '../../lib/mockShell'
import type { Project } from '../../types/project'
import { Avatar } from '../ui/Avatar'
import { ModalHeader } from './ModalHeader'
import { roleMeta } from './roleMeta'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DEFAULT_ROLE = 'Contributor' // safest default; the legacy modal preselected the first role (Owner)

function parseEmails(text: string) {
  const parts = text.split(/[,;\s]+/).filter(Boolean)
  return { valid: parts.filter((p) => EMAIL_RE.test(p)), invalid: parts.filter((p) => !EMAIL_RE.test(p)) }
}

function unique(list: string[]) {
  const seen = new Set<string>()
  return list.filter((e) => {
    const k = e.toLowerCase()
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

interface Props {
  project: Project
  onClose: () => void
}

export function AddMemberModal({ project, onClose }: Props) {
  const [emails, setEmails] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [roleId, setRoleId] = useState(() => mockRoles.find((r) => r.name === DEFAULT_ROLE)?.id ?? mockRoles[0].id)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const members = getMockMembers(project.id)

  /** Turns the text in the input into tags. Returns false (and shows why) if any part is invalid. */
  function commitDraft(): boolean {
    const { valid, invalid } = parseEmails(draft)
    if (invalid.length > 0) {
      setError(`"${invalid[0]}" is not a valid email address.`)
      return false
    }
    if (valid.length > 0) setEmails((prev) => unique([...prev, ...valid]))
    setDraft('')
    setError(null)
    return true
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
      e.preventDefault() // Enter must add a tag, not submit the form
      commitDraft()
    } else if (e.key === 'Backspace' && draft === '' && emails.length > 0) {
      setEmails((prev) => prev.slice(0, -1))
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const { valid, invalid } = parseEmails(draft)
    if (invalid.length > 0) {
      setError(`"${invalid[0]}" is not a valid email address.`)
      return
    }
    const all = unique([...emails, ...valid])
    if (all.length === 0) {
      setError('Add at least one email address.')
      return
    }
    // TODO (Step 4): POST flowtick/project/member/invite { email: all, projectId, roleId }
    onClose()
  }

  return (
    <Modal show onHide={onClose} centered className="ft-modal" aria-labelledby="ft-member-title">
      <form onSubmit={onSubmit} noValidate>
        <ModalHeader icon="bi-person-plus-fill" title="Add member" subtitle={`Invite people to ${project.name}`} />

        <Modal.Body>
          <div className="ft-field">
            <label className="ft-label" htmlFor="ft-member-email">
              Email addresses <span className="ft-req">*</span>
            </label>
            {/* The wrapper is a mouse convenience only: the input is the real, focusable control. */}
            <div
              className={cx('ft-tags', error && 'is-invalid')}
              onClick={() => inputRef.current?.focus()}
              role="presentation"
            >
              {emails.map((email) => (
                <span key={email} className="ft-tag">
                  {email}
                  <button
                    type="button"
                    aria-label={`Remove ${email}`}
                    onClick={() => setEmails((prev) => prev.filter((x) => x !== email))}
                  >
                    <i className="bi bi-x" aria-hidden="true" />
                  </button>
                </span>
              ))}
              <input
                id="ft-member-email"
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
                onBlur={() => draft.trim() && commitDraft()}
                placeholder={emails.length === 0 ? 'name@company.com' : ''}
                autoComplete="off"
                autoFocus
                aria-describedby="ft-member-hint"
                aria-invalid={!!error}
              />
            </div>
            {error ? (
              <div className="ft-error" role="alert">
                <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> {error}
              </div>
            ) : (
              <div className="ft-hint" id="ft-member-hint">
                Press Enter or comma after each address. Invites expire in 7 days.
              </div>
            )}
          </div>

          <div className="ft-field" role="radiogroup" aria-labelledby="ft-role-label">
            <div className="ft-label" id="ft-role-label">
              Role <span className="ft-req">*</span>
            </div>
            <div className="ft-choice-grid">
              {mockRoles.map((role) => {
                const meta = roleMeta[role.name]
                const selected = role.id === roleId
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={cx('ft-choice', selected && 'is-selected')}
                    onClick={() => setRoleId(role.id)}
                  >
                    <i className={cx('bi', meta.icon)} style={{ color: meta.color }} aria-hidden="true" />
                    <span className="ft-choice__name">{role.name}</span>
                    <span className="ft-choice__desc">{meta.description}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="ft-field mb-0">
            <div className="ft-label">
              Current members <span className="ft-optional">({members.length})</span>
            </div>
            <ul className="ft-members">
              {members.map((m) => (
                <li key={m.id}>
                  <Avatar name={m.name} color={m.colorCode} size={28} />
                  <div className="min-w-0 flex-grow-1">
                    <div className="ft-members__name">{m.name}</div>
                    <div className="ft-members__email">{m.email}</div>
                  </div>
                  <span className="ft-role-tag">{m.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            <i className="bi bi-send me-2" aria-hidden="true" />
            Send invites
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
