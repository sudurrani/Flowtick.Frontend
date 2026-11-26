import { useState, type FormEvent } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import type { Project } from '../../types/project'

interface Props {
  project: Project
  onClose: () => void
}

// The legacy menu had a "Delete project" item that did nothing. Destructive, so it asks the
// user to type the project name first.
export function DeleteProjectModal({ project, onClose }: Props) {
  const [typed, setTyped] = useState('')
  const matches = typed.trim() === project.name

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!matches) return
    // TODO (Step 4): DELETE flowtick/projects/{project.id}, refresh the project list and,
    // if this project is open, navigate to /dashboard.
    onClose()
  }

  return (
    <Modal show onHide={onClose} centered className="ft-modal" size="sm">
      <form onSubmit={onSubmit} noValidate>
        <Modal.Header closeButton className="ft-modal__head">
          <span className="ft-modal__icon ft-modal__icon--danger" aria-hidden="true">
            <i className="bi bi-trash3" />
          </span>
          <Modal.Title as="h2" className="ft-modal__title">
            Delete project
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <p className="mb-3">
            This permanently deletes <strong>{project.name}</strong> with all its boards, backlog and tasks. This
            cannot be undone.
          </p>
          <label className="ft-label" htmlFor="ft-delete-confirm">
            Type the project name to confirm
          </label>
          <Form.Control
            id="ft-delete-confirm"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={project.name}
            autoComplete="off"
            autoFocus
          />
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" disabled={!matches}>
            Delete project
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
