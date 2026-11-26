import { useId, type ReactElement } from 'react'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'

interface TipProps {
  label: string
  /** When false the tooltip is skipped and children render as-is. */
  enabled?: boolean
  placement?: 'top' | 'right' | 'bottom' | 'left'
  children: ReactElement
}

export function Tip({ label, enabled = true, placement = 'right', children }: TipProps) {
  const id = useId()
  if (!enabled) return children
  return (
    <OverlayTrigger placement={placement} overlay={<Tooltip id={id}>{label}</Tooltip>}>
      {children}
    </OverlayTrigger>
  )
}
