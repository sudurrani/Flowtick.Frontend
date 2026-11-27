import { useState, type FormEvent } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import { cx } from '../../lib/format'
import { isEmptyHtml } from '../../lib/richText'
import { creatableTypes, priorities, priorityColors } from '../../lib/taskMeta'
import type { Priority } from '../../types/board'
import type { Person } from '../ui/PersonPicker'
import { SearchSelect, type SearchSelectOption } from '../ui/SearchSelect'
import { LazyRichEditor } from '../task/LazyRichEditor'
import { ModalHeader } from './ModalHeader'

export interface NewTaskDraft {
  typeId: number
  title: string
  description: string
  priority: Priority
  assigneeId: number | null
  reviewerId: number | null
  statusId: number
}

interface Props {
  initialTypeId: number
  members: ReadonlyArray<Person>
  currentUserId: number
  onCreate: (draft: NewTaskDraft) => void
  onClose: () => void
}

// The "Create task" dialog opened from the board's Create menu (legacy _CreateTaskModalPartialVIew).
// The description uses the same rich-text editor as the task page (pasted images are embedded: the task has no id yet).
export function CreateTaskModal({ initialTypeId, members, currentUserId, onCreate, onClose }: Props) {
  const [typeId, setTypeId] = useState(initialTypeId)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('Medium')
  const [assigneeId, setAssigneeId] = useState<number | null>(currentUserId)
  const [reviewerId, setReviewerId] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const titleError = submitted && title.trim() === ''

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (title.trim() === '') return
    onCreate({ typeId, title: title.trim(), description: isEmptyHtml(description) ? '' : description, priority, assigneeId, reviewerId, statusId: 1 })
  }

  const personOptions: SearchSelectOption[] = [
    { value: '', label: 'Unassigned', icon: 'bi-person-dash' },
    ...members.map((m) => ({ value: String(m.id), label: m.name, avatar: { name: m.name, color: m.colorCode } })),
  ]

  const personSelect = (id: string, value: number | null, set: (v: number | null) => void, label: string) => (
    <div className="col-sm-6">
      <label className="ft-label" htmlFor={id}>
        {label}
      </label>
      <SearchSelect
        block
        id={id}
        options={personOptions}
        value={value === null ? '' : String(value)}
        onChange={(v) => set(v === '' ? null : Number(v))}
        placeholder="Unassigned"
        label={label}
        searchPlaceholder="Search people…"
      />
    </div>
  )

  return (
    <Modal show onHide={onClose} centered className="ft-modal">
      <form onSubmit={onSubmit} noValidate>
        <ModalHeader icon="bi-plus-square" title="Create task" subtitle="Add work to this board" />

        <Modal.Body>
          <div className="ft-field" role="radiogroup" aria-labelledby="ct-type-label">
            <div className="ft-label" id="ct-type-label">
              Type
            </div>
            <div className="bd-typepick">
              {creatableTypes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={typeId === t.id}
                  className={cx('bd-typepick__opt', typeId === t.id && 'is-on')}
                  onClick={() => setTypeId(t.id)}
                >
                  <i className={cx('bi', t.icon)} style={{ color: t.color }} aria-hidden="true" />
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div className="ft-field">
            <label className="ft-label" htmlFor="ct-title">
              Title <span className="ft-req">*</span>
            </label>
            <Form.Control
              id="ct-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              autoComplete="off"
              autoFocus
              isInvalid={titleError}
            />
            {titleError && (
              <div className="ft-error" role="alert">
                <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> A title is required.
              </div>
            )}
          </div>

          <div className="ft-field">
            <div className="ft-label" aria-hidden="true">
              Description <span className="ft-optional">(optional)</span>
            </div>
            <LazyRichEditor value="" compact label="Description" placeholder="Goal, acceptance criteria, links…" onChange={setDescription} />
          </div>

          <div className="row g-3">
            {personSelect('ct-assignee', assigneeId, setAssigneeId, 'Assignee')}
            {personSelect('ct-reviewer', reviewerId, setReviewerId, 'Reviewer')}
            <div className="col-sm-6">
              <label className="ft-label" htmlFor="ct-priority">
                Priority
              </label>
              <SearchSelect
                block
                id="ct-priority"
                options={priorities.map((p) => ({ value: p, label: p, icon: 'bi-flag-fill', iconColor: priorityColors[p] }))}
                value={priority}
                onChange={(v) => setPriority(v as Priority)}
                placeholder="Priority"
                label="Priority"
                searchable={false}
              />
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            Create task
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
