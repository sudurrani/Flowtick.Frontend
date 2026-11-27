import { useState, type KeyboardEvent } from 'react'
import { Dropdown } from 'react-bootstrap'
import { Avatar } from '../../components/ui/Avatar'
import { PersonPicker, type Person } from '../../components/ui/PersonPicker'
import { cx } from '../../lib/format'
import { creatableTypes, taskTypes } from '../../lib/taskMeta'

interface QuickCreateProps {
  members: ReadonlyArray<Person>
  currentUserId: number
  onSubmit: (draft: { title: string; typeId: number; assigneeId: number | null }) => void
  onCancel: () => void
}

// The inline "+ Create" card at the bottom of a column (legacy flowtick-create-card).
export function QuickCreate({ members, currentUserId, onSubmit, onCancel }: QuickCreateProps) {
  const [title, setTitle] = useState('')
  const [typeId, setTypeId] = useState(creatableTypes[0].id)
  const [assigneeId, setAssigneeId] = useState<number | null>(currentUserId)
  const [error, setError] = useState(false)
  const type = taskTypes.find((t) => t.id === typeId) ?? taskTypes[0]
  const assignee = members.find((m) => m.id === assigneeId)

  function submit() {
    if (title.trim() === '') {
      setError(true)
      return
    }
    onSubmit({ title: title.trim(), typeId, assigneeId })
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    } else if (e.key === 'Escape') {
      onCancel()
    }
  }

  return (
    <div className="bd-quick">
      <textarea
        className={cx('bd-quick__input', error && 'is-invalid')}
        value={title}
        onChange={(e) => {
          setTitle(e.target.value)
          setError(false)
        }}
        onKeyDown={onKeyDown}
        placeholder="What needs to be done?"
        aria-label="Task title"
        rows={2}
        autoFocus
      />
      {error && (
        <div className="ft-error" role="alert">
          Write a title first.
        </div>
      )}
      <div className="bd-quick__foot">
        <Dropdown>
          <Dropdown.Toggle as="button" type="button" bsPrefix="bd-quick__tool" aria-label={`Type: ${type.name}. Change type`}>
            <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" />
            <i className="bi bi-chevron-down" aria-hidden="true" />
          </Dropdown.Toggle>
          <Dropdown.Menu popperConfig={{ strategy: 'fixed' }}>
            {creatableTypes.map((t) => (
              <Dropdown.Item key={t.id} as="button" type="button" active={t.id === typeId} onClick={() => setTypeId(t.id)}>
                <i className={cx('bi', t.icon)} style={{ color: t.color }} aria-hidden="true" /> {t.name}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>

        <PersonPicker people={members} value={assigneeId} onChange={setAssigneeId} label={`Assignee: ${assignee?.name ?? 'Unassigned'}. Change assignee`} className="bd-quick__person">
          {assignee ? <Avatar name={assignee.name} color={assignee.colorCode} size={22} /> : <span className="bd-unassigned" aria-hidden="true"><i className="bi bi-person" /></span>}
        </PersonPicker>

        <span className="ms-auto d-flex gap-1">
          <button type="button" className="bd-quick__btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="bd-quick__btn is-primary" onClick={submit}>
            Create <i className="bi bi-arrow-return-left" aria-hidden="true" />
          </button>
        </span>
      </div>
    </div>
  )
}
