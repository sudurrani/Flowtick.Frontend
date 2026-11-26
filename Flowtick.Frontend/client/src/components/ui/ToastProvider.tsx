import { useMemo, useState, type ReactNode } from 'react'
import { Toast, ToastContainer } from 'react-bootstrap'
import { cx } from '../../lib/format'
import { ToastContext, type ToastApi } from './toastContext'

interface Message {
  text: string
  tone: 'success' | 'error'
  /** Changes on every call, so repeating the same text still shows again. */
  id: number
}

// One toast at the bottom-right for the whole app. Pages that already render their own AppToast keep
// working; new code should call useToast() instead.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null)

  const api = useMemo<ToastApi>(
    () => ({
      success: (text) => setMessage({ text, tone: 'success', id: Date.now() }),
      error: (text) => setMessage({ text, tone: 'error', id: Date.now() }),
    }),
    [],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastContainer position="bottom-end" containerPosition="fixed" className="p-3 ui-toasts">
        <Toast key={message?.id} show={message !== null} onClose={() => setMessage(null)} delay={message?.tone === 'error' ? 5000 : 3000} autohide className={cx(message?.tone === 'error' && 'ui-toast--error')}>
          <Toast.Body className="ui-toast" role={message?.tone === 'error' ? 'alert' : 'status'}>
            <i className={cx('bi', message?.tone === 'error' ? 'bi-exclamation-triangle-fill' : 'bi-check-circle-fill')} aria-hidden="true" />
            {message?.text}
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </ToastContext.Provider>
  )
}
