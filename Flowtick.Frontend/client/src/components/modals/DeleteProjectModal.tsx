import { useState, type FormEvent } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import { useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { deleteProject } from '../../api/projects'
import { parseApiError } from '../../lib/apiError'
import { paths } from '../../routes/paths'
import type { Project } from '../../types/project'
import { useShell } from '../shell/shellContext'
import { useToast } from '../ui/toastContext'

interface Props {
  project: Project
  onClose: () => void
}

// The legacy menu had a "Delete project" item that did nothing. Destructive, so it asks the
// user to type the project name first.
// No legacy page ever called a delete endpoint: DELETE flowtick/projects/{id} is the REST guess. If the gateway
// does not have it (404/405), the dialog says so instead of pretending.
export function DeleteProjectModal({ project, onClose }: Props) {
  const [typed, setTyped] = useState('')
  const matches = typed.trim() === project.name
  const { reloadProjects } = useShell()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const remove = useMutation({
    mutationFn: () => deleteProject(project.id),
    onSuccess: () => {
      reloadProjects()
      toast.success(`Project "${project.name}" deleted`)
      onClose()
      if (pathname.startsWith(`/project/${project.id}/`)) navigate(paths.dashboard, { replace: true })
    },
  })
  const failure = remove.error ? parseApiError(remove.error) : null
  const unsupported = failure?.status === 404 || failure?.status === 405

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!matches || remove.isPending) return
    remove.mutate()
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
          {failure && (
            <div className="ft-error mt-2" role="alert">
              <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />{' '}
              {unsupported ? 'Deleting projects is not available on the server yet.' : failure.message}
            </div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" disabled={!matches || remove.isPending}>
            {remove.isPending ? 'Deleting…' : 'Delete project'}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
