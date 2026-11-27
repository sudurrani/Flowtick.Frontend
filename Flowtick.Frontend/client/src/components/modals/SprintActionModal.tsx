import { Button, Modal } from 'react-bootstrap'
import { formatRange, plural } from '../../pages/backlog/backlogUtils'
import type { Sprint } from '../../types/board'
import { ModalHeader } from './ModalHeader'

interface Props {
  kind: 'start' | 'complete'
  sprint: Sprint
  total: number
  done: number
  /** Another sprint that is already active (starting a second one is allowed but flagged). */
  otherActive?: Sprint
  onConfirm: () => void
  onClose: () => void
}

// Short confirmation before starting or completing a sprint. The legacy page did both with one
// click and no message. Confirming saves through the shared store (PUT flowtick/sprints/{id}/active or .../complete).
export function SprintActionModal({ kind, sprint, total, done, otherActive, onConfirm, onClose }: Props) {
  const starting = kind === 'start'
  const warn = starting && !!otherActive
  const notDone = total - done

  return (
    <Modal show onHide={onClose} centered className="ft-modal" size="sm">
      <ModalHeader
        icon={starting ? 'bi-play-circle' : 'bi-check2-circle'}
        tone={warn ? 'warning' : 'default'}
        title={starting ? `Start ${sprint.name}` : `Complete ${sprint.name}`}
        subtitle={starting ? `${plural(total, 'task')} · ${formatRange(sprint.startDate, sprint.endDate)}` : `${done} of ${total} tasks done`}
      />
      <Modal.Body>
        {starting ? (
          <>
            <p className="mb-2">The sprint becomes active, and its tasks show on the board.</p>
            {warn && (
              <p className="mb-0 text-secondary">
                <strong>{otherActive.name}</strong> is still active, so two sprints will run at the same time.
              </p>
            )}
          </>
        ) : (
          <>
            <p className="mb-2">{notDone === 0 ? 'All tasks are done.' : `${plural(notDone, 'task')} ${notDone === 1 ? 'is' : 'are'} not done yet.`}</p>
            <p className="mb-0 text-secondary">A completed sprint is read-only.</p>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={onConfirm} autoFocus>
          {starting ? 'Start sprint' : 'Complete sprint'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
