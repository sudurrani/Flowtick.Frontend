import { Toast, ToastContainer } from 'react-bootstrap'

interface AppToastProps {
  /** The message to show, or null to hide. */
  message: string | null
  onClose: () => void
}

// Small confirmation toast pinned to the bottom-right of the window (disappears after 3 seconds).
export function AppToast({ message, onClose }: AppToastProps) {
  return (
    <ToastContainer position="bottom-end" containerPosition="fixed" className="p-3 ui-toasts">
      <Toast show={message !== null} onClose={onClose} delay={3000} autohide>
        <Toast.Body className="ui-toast">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          {message}
        </Toast.Body>
      </Toast>
    </ToastContainer>
  )
}
