import { Button, Modal } from 'react-bootstrap'
import { ModalHeader } from './ModalHeader'

export type SprintConfirmKind = 'none' | 'active' | 'planned' | 'completed'

interface Props {
  kind: SprintConfirmKind
  sprintName: string
  projectName: string
  /** Called when the user agrees to go ahead (not shown for completed sprints). */
  onConfirm: () => void
  onClose: () => void
}

// The four dialogs the legacy board showed before creating a task on a scrum board
// (_SprintConfirmationModalPartialView). Shared with the backlog page.
export function SprintConfirmModal({ kind, sprintName, projectName, onConfirm, onClose }: Props) {
  const content = {
    none: {
      icon: 'bi-inbox',
      tone: 'default' as const,
      title: 'Create task in backlog',
      subtitle: 'No sprint selected',
      message: 'A task without a sprint is created in the backlog. You can assign it to a sprint later, during sprint planning.',
      note: 'Tip: tasks in the backlog can be prioritised and moved to a sprint at any time.',
      target: `${projectName} Backlog`,
      action: 'Create in backlog',
    },
    active: {
      icon: 'bi-exclamation-triangle',
      tone: 'warning' as const,
      title: 'Active sprint warning',
      subtitle: 'This action will affect the current sprint',
      message: "This task will change the scope of the active sprint. Adding work to an active sprint can affect your team's capacity and sprint goals.",
      note: 'Consider the impact on your sprint commitments before you continue.',
      target: `${sprintName} · in progress`,
      action: 'Add to sprint',
    },
    planned: {
      icon: 'bi-calendar-check',
      tone: 'default' as const,
      title: 'Planned sprint confirmation',
      subtitle: 'The task will be added to a future sprint',
      message: 'This task is created in the planned sprint and becomes available when the sprint starts.',
      note: 'You can edit or move it before the sprint begins.',
      target: `${sprintName} · planned`,
      action: 'Add to sprint',
    },
    completed: {
      icon: 'bi-lock',
      tone: 'danger' as const,
      title: 'Cannot create task',
      subtitle: 'This sprint is already completed',
      message: 'Tasks cannot be created in a completed sprint. Completed sprints are locked and cannot be changed.',
      note: undefined,
      target: `${sprintName} · completed`,
      action: undefined,
    },
  }[kind]

  return (
    <Modal show onHide={onClose} centered className="ft-modal" size="sm">
      <ModalHeader icon={content.icon} title={content.title} subtitle={content.subtitle} tone={content.tone} />
      <Modal.Body>
        <div className="ft-confirm__target">
          <span className="ft-confirm__label">Target</span>
          {content.target}
        </div>
        <p className="mb-2">{content.message}</p>
        {content.note && <p className="mb-0 text-secondary">{content.note}</p>}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onClose}>
          {content.action ? 'Cancel' : 'Close'}
        </Button>
        {content.action && (
          <Button variant="primary" onClick={onConfirm} autoFocus>
            {content.action}
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  )
}
