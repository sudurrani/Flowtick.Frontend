import { useState, type FormEvent } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import { useMemberOptions } from '../../hooks/useMemberOptions'
import type { SprintState } from '../../types/board'
import type { Project } from '../../types/project'
import { useProjectData } from '../shell/projectDataContext'
import { SearchSelect, type SearchSelectOption } from '../ui/SearchSelect'
import { ModalHeader } from './ModalHeader'

interface Props {
  project: Project
  onClose: () => void
  /** Called with the new sprint's name once the server has created it. */
  onCreated: (name: string) => void
}

const statusOptions: SearchSelectOption[] = [
  { value: 'Planned', label: 'Planned', icon: 'bi-calendar-event', iconColor: '#4f46e5' },
  { value: 'Active', label: 'Active', icon: 'bi-play-circle-fill', iconColor: '#0f766e' },
]

const pad = (v: number) => String(v).padStart(2, '0')
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// The "Create sprint" dialog (legacy _CreateSprintModalPartialView): name, status, dates, goal,
// capacity (story points), lead and description. Opened from the Backlog and from the Board's
// Create menu. Saves with POST flowtick/project/{id}/sprints; the dialog stays open if that fails (the store shows why).
export function CreateSprintModal({ project, onClose, onCreated }: Props) {
  const { sprintsOf, addSprint } = useProjectData()
  const existing = sprintsOf(project.id)
  const members = useMemberOptions(project.id)
  const leadOptions: SearchSelectOption[] = [
    { value: '', label: 'No lead assigned', icon: 'bi-person-dash' },
    ...members.map((m) => ({ value: String(m.id), label: m.name, avatar: { name: m.name, color: m.colorCode } })),
  ]

  // Suggested name and dates: the next sprint number, starting the day after the last sprint ends
  // (or today) and lasting two weeks. Worked out once when the dialog opens.
  const [suggested] = useState(() => {
    const number = Math.max(0, ...existing.map((s) => Number(/(\d+)\s*$/.exec(s.name)?.[1] ?? 0))) + 1
    const lastEnd = existing.reduce((latest, s) => (s.endDate > latest ? s.endDate : latest), '')
    const start = new Date()
    if (lastEnd) {
      const d = new Date(`${lastEnd}T00:00:00`)
      d.setDate(d.getDate() + 1)
      if (d > start) start.setTime(d.getTime())
    }
    const end = new Date(start)
    end.setDate(end.getDate() + 13)
    return { number, start: toISO(start), end: toISO(end) }
  })
  const nextNumber = suggested.number
  const [name, setName] = useState(`Sprint ${suggested.number}`)
  const [status, setStatus] = useState<SprintState>('Planned')
  const [startDate, setStartDate] = useState(suggested.start)
  const [endDate, setEndDate] = useState(suggested.end)
  const [goal, setGoal] = useState('')
  const [capacity, setCapacity] = useState('')
  const [leadId, setLeadId] = useState<number | null>(null)
  const [description, setDescription] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  const nameError = submitted && name.trim() === ''
  const datesMissing = submitted && (startDate === '' || endDate === '')
  const datesOrder = startDate !== '' && endDate !== '' && endDate < startDate
  const hasActive = existing.some((s) => s.status === 'Active')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (saving || name.trim() === '' || startDate === '' || endDate === '' || datesOrder) return
    setSaving(true)
    const ok = await addSprint(project.id, {
      name: name.trim(),
      status,
      startDate,
      endDate,
      goal: goal.trim(),
      capacity: capacity === '' ? null : Number(capacity),
      leadId,
      description: description.trim(),
    })
    setSaving(false)
    if (ok) onCreated(name.trim())
  }

  return (
    <Modal show onHide={onClose} centered className="ft-modal">
      <form onSubmit={onSubmit} noValidate>
        <ModalHeader icon="bi-collection" title="Create sprint" subtitle={`${project.name} · Sprint ${nextNumber} will be next`} />

        <Modal.Body>
          <div className="row g-3 mb-3">
            <div className="col-sm-7">
              <label className="ft-label" htmlFor="cs-name">
                Name <span className="ft-req">*</span>
              </label>
              <Form.Control id="cs-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" autoFocus isInvalid={nameError} />
              {nameError && (
                <div className="ft-error" role="alert">
                  <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> A name is required.
                </div>
              )}
            </div>
            <div className="col-sm-5">
              <label className="ft-label" htmlFor="cs-status">
                Status <span className="ft-req">*</span>
              </label>
              <SearchSelect
                block
                id="cs-status"
                options={statusOptions}
                value={status}
                onChange={(v) => setStatus(v as SprintState)}
                placeholder="Status"
                label="Status"
                searchable={false}
              />
            </div>
          </div>
          {status === 'Active' && hasActive && (
            <div className="ft-info mb-3">
              <i className="bi bi-info-circle-fill" aria-hidden="true" />
              <p>Another sprint is already active. Two sprints will run at the same time.</p>
            </div>
          )}

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label className="ft-label" htmlFor="cs-start">
                Start date <span className="ft-req">*</span>
              </label>
              <Form.Control id="cs-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} isInvalid={datesMissing && startDate === ''} />
            </div>
            <div className="col-sm-6">
              <label className="ft-label" htmlFor="cs-end">
                End date <span className="ft-req">*</span>
              </label>
              <Form.Control id="cs-end" type="date" value={endDate} min={startDate || undefined} onChange={(e) => setEndDate(e.target.value)} isInvalid={(datesMissing && endDate === '') || datesOrder} />
            </div>
            {(datesMissing || datesOrder) && (
              <div className="col-12">
                <div className="ft-error" role="alert">
                  <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />{' '}
                  {datesOrder ? 'The end date must be on or after the start date.' : 'Choose a start and an end date.'}
                </div>
              </div>
            )}
          </div>

          <div className="ft-field">
            <label className="ft-label" htmlFor="cs-goal">
              Sprint goal <span className="ft-optional">(optional)</span>
            </label>
            <Form.Control id="cs-goal" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="What does the team aim to achieve?" autoComplete="off" />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label className="ft-label" htmlFor="cs-capacity">
                Capacity <span className="ft-optional">(story points, optional)</span>
              </label>
              <Form.Control id="cs-capacity" type="number" min={0} value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="e.g. 40" />
            </div>
            <div className="col-sm-6">
              <label className="ft-label" htmlFor="cs-lead">
                Sprint lead <span className="ft-optional">(optional)</span>
              </label>
              <SearchSelect
                block
                id="cs-lead"
                options={leadOptions}
                value={leadId === null ? '' : String(leadId)}
                onChange={(v) => setLeadId(v === '' ? null : Number(v))}
                placeholder="No lead assigned"
                label="Sprint lead"
                searchPlaceholder="Search people…"
              />
            </div>
          </div>

          <div className="ft-field mb-0">
            <label className="ft-label" htmlFor="cs-desc">
              Description <span className="ft-optional">(optional)</span>
            </label>
            <Form.Control id="cs-desc" as="textarea" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Focus areas or notes for this sprint…" />
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            <i className={saving ? 'spinner-border spinner-border-sm me-2' : 'bi bi-plus-lg me-2'} aria-hidden="true" />
            {saving ? 'Creating…' : 'Create sprint'}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
