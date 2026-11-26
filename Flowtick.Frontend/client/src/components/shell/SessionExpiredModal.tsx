import { Button, Modal } from 'react-bootstrap'
import { useLocation } from 'react-router-dom'
import { useSignOut } from '../../hooks/useSignOut'
import { useSession } from '../auth/sessionContext'
import { ModalHeader } from '../modals/ModalHeader'

// The legacy "Session Expired" prompt. Opens when the token reaches its expiry time or the server answers
// 401. "Not now" keeps the page open (as the legacy "No" did), e.g. to copy unsaved text first.
// "Sign in again" comes back to this same page afterwards and keeps the person's saved filters.
export function SessionExpiredModal() {
  const { promptOpen, closePrompt } = useSession()
  const signOut = useSignOut()
  const { pathname, search, hash } = useLocation()

  const signInAgain = () => {
    closePrompt()
    signOut({ returnTo: pathname + search + hash, keepUserData: true })
  }

  return (
    <Modal show={promptOpen} onHide={closePrompt} centered className="ft-modal" backdrop="static" aria-labelledby="session-expired-title">
      <ModalHeader icon="bi-lock" title="Session expired" tone="warning" titleId="session-expired-title" />
      <Modal.Body>Your session has expired. Sign in again to carry on where you left off.</Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={closePrompt}>
          Not now
        </Button>
        <Button variant="primary" autoFocus onClick={signInAgain}>
          Sign in again
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
