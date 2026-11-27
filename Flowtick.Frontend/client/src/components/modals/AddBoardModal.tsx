import { useState, type FormEvent } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import { useMutation } from '@tanstack/react-query'
import { createBoard } from '../../api/projects'
import { parseApiError } from '../../lib/apiError'
import { cx } from '../../lib/format'
import { useShell } from '../shell/shellContext'
import { useToast } from '../ui/toastContext'
import type { BoardType, Project } from '../../types/project'
import { ModalHeader } from './ModalHeader'

const boardTypes: Array<{ type: BoardType; name: string; desc: string; icon: string; color: string }> = [
  { type: 'scrum', name: 'Scrum board', desc: 'Sprint-based, backlog, velocity tracking', icon: 'bi-kanban', color: '#0f766e' },
  { type: 'kanban', name: 'Kanban board', desc: 'Continuous flow, no sprints', icon: 'bi-layout-three-columns', color: '#7c3aed' },
]

interface Props {
  project: Project
  onClose: () => void
}

export function AddBoardModal({ project, onClose }: Props) {
  const [type, setType] = useState<BoardType>('scrum')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const nameError = submitted && name.trim() === ''
  const { reloadProjects } = useShell()
  const toast = useToast()

  const create = useMutation({
    mutationFn: () => createBoard(project.id, { name: name.trim(), description: description.trim(), type }),
    onSuccess: () => {
      reloadProjects()
      toast.success(`Board "${name.trim()}" added to ${project.name}`)
      onClose()
    },
  })

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (name.trim() === '' || create.isPending) return
    create.mutate()
  }

  return (
    <Modal show onHide={onClose} centered className="ft-modal">
      <form onSubmit={onSubmit} noValidate>
        <ModalHeader icon="bi-kanban-fill" title="Add board" subtitle={`Add a board to ${project.name}`} />

        <Modal.Body>
          <div className="ft-field" role="radiogroup" aria-labelledby="ft-board-type-label">
            <div className="ft-label" id="ft-board-type-label">
              Board type <span className="ft-req">*</span>
            </div>
            <div className="ft-choice-grid ft-choice-grid--2">
              {boardTypes.map((t) => (
                <button
                  key={t.type}
                  type="button"
                  role="radio"
                  aria-checked={type === t.type}
                  className={cx('ft-choice', type === t.type && 'is-selected')}
                  onClick={() => setType(t.type)}
                >
                  <i className={cx('bi', t.icon)} style={{ color: t.color }} aria-hidden="true" />
                  <span className="ft-choice__name">{t.name}</span>
                  <span className="ft-choice__desc">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ft-field">
            <label className="ft-label" htmlFor="ft-board-name">
              Board name <span className="ft-req">*</span>
            </label>
            <Form.Control
              id="ft-board-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Development board"
              maxLength={60}
              autoComplete="off"
              autoFocus
              isInvalid={nameError}
              aria-describedby={nameError ? 'ft-board-name-error' : undefined}
            />
            {nameError && (
              <div className="ft-error" id="ft-board-name-error" role="alert">
                <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> Board name is required.
              </div>
            )}
          </div>

          <div className="ft-field mb-0">
            <label className="ft-label" htmlFor="ft-board-desc">
              Description <span className="ft-optional">(optional)</span>
            </label>
            <Form.Control
              id="ft-board-desc"
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this board for?"
            />
          </div>
          {create.isError && (
            <div className="ft-error mt-2" role="alert">
              <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> {parseApiError(create.error).message}
            </div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={create.isPending}>
            {create.isPending ? <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" /> : <i className="bi bi-plus-circle me-2" aria-hidden="true" />}
            {create.isPending ? 'Creating…' : 'Create board'}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
