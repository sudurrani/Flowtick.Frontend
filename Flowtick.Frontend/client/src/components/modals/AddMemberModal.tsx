import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button, Modal } from 'react-bootstrap'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { inviteMembers } from '../../api/projects'
import { queryKeys, useProjectMembers, useProjectRoles } from '../../hooks/queries'
import { parseApiError } from '../../lib/apiError'
import { cx } from '../../lib/format'
import { useToast } from '../ui/toastContext'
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
  const rolesQuery = useProjectRoles()
  const roles = rolesQuery.data ?? []
  const [pickedRoleId, setRoleId] = useState<number | null>(null)
  const roleId = pickedRoleId ?? roles.find((r) => r.name === DEFAULT_ROLE)?.id ?? roles[0]?.id ?? null
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const membersQuery = useProjectMembers(project.id)
  const members = membersQuery.data ?? []
  const queryClient = useQueryClient()
  const toast = useToast()

  const invite = useMutation({
    mutationFn: (all: string[]) => inviteMembers(project.id, all, roleId ?? 0),
    onSuccess: (_, all) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.members(project.id) })
      toast.success(all.length === 1 ? `Invitation sent to ${all[0]}` : `${all.length} invitations sent`)
      onClose()
    },
    onError: (err) => setError(parseApiError(err).message),
  })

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
    if (!roleId) {
      setError('Roles are still loading. Try again in a moment.')
      return
    }
    // Already a member (or already invited): no need to send again.
    const known = new Set(members.map((m) => m.email.toLowerCase()))
    const fresh = all.filter((e) => !known.has(e.toLowerCase()))
    if (fresh.length === 0) {
      setError(all.length === 1 ? `${all[0]} is already in this project.` : 'Everyone listed is already in this project.')
      return
    }
    setEmails(fresh)
    setDraft('')
    invite.mutate(fresh)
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
                Press Enter or comma after each address. Each person gets an email with a link to join.
              </div>
            )}
          </div>

          <div className="ft-field" role="radiogroup" aria-labelledby="ft-role-label">
            <div className="ft-label" id="ft-role-label">
              Role <span className="ft-req">*</span>
            </div>
            <div className="ft-choice-grid">
              {rolesQuery.isPending && <div className="ft-hint">Loading roles…</div>}
              {rolesQuery.isError && <div className="ft-error">Could not load roles.</div>}
              {roles.map((role) => {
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
            {membersQuery.isPending && <div className="ft-hint">Loading members…</div>}
            {membersQuery.isError && <div className="ft-error">Could not load the members.</div>}
            <ul className="ft-members">
              {members.map((m) => (
                <li key={m.id}>
                  <Avatar name={m.name} color={m.colorCode} size={28} />
                  <div className="min-w-0 flex-grow-1">
                    <div className="ft-members__name">{m.name}</div>
                    <div className="ft-members__email">{m.email}</div>
                  </div>
                  <span className="ft-role-tag">{m.pending ? `${m.role} · invited` : m.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={invite.isPending}>
            {invite.isPending ? (
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            ) : (
              <i className="bi bi-send me-2" aria-hidden="true" />
            )}
            {invite.isPending ? 'Sending…' : 'Send invites'}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
