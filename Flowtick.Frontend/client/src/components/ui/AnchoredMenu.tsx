import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject, type SyntheticEvent } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../lib/format'

interface AnchoredMenuProps {
  /** The button the menu belongs to; the menu opens just below it (or above when there is no room). */
  anchorRef: RefObject<HTMLElement | null>
  open: boolean
  /** Called on Escape and on a press outside the menu and its button. */
  onClose: () => void
  className?: string
  /** Minimum width in px; the menu is never narrower than its button either. Default 220. */
  minWidth?: number
  children: ReactNode
}

// Stops presses and clicks inside the menu from reaching a draggable row or card behind it
// (React events bubble through portals, so the row would otherwise still receive them).
const stop = (e: SyntheticEvent) => e.stopPropagation()

// A menu drawn in a portal on <body> and placed with position: fixed from the button's on-screen
// rectangle. Unlike a popper-positioned menu it cannot be thrown off, or clipped, by a table
// wrapper, a panel with overflow, or any other ancestor of the button.
export function AnchoredMenu({ anchorRef, open, onClose, className, minWidth = 220, children }: AnchoredMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  // Inside the task panel or a dialog the menu joins that element instead of <body>: both trap
  // focus, and would pull it back out of a menu that lives outside them (the search box).
  const [host, setHost] = useState<HTMLElement | null>(null)

  useLayoutEffect(() => {
    if (open) setHost(anchorRef.current?.closest<HTMLElement>('.offcanvas, .modal') ?? document.body)
  }, [open, anchorRef])

  const place = () => {
    const anchor = anchorRef.current
    const menu = menuRef.current
    if (!anchor || !menu) return
    const a = anchor.getBoundingClientRect()
    menu.style.minWidth = `${Math.max(minWidth, a.width)}px`
    const { offsetWidth: w, offsetHeight: h } = menu
    const room = window.innerHeight - a.bottom
    const above = room < h + 8 && a.top > room
    menu.style.top = `${Math.max(8, above ? a.top - h - 2 : a.bottom + 2)}px`
    menu.style.left = `${Math.max(8, Math.min(a.left, window.innerWidth - w - 8))}px`
  }

  // Runs after every render while open, so the menu stays put when the list shrinks while typing.
  useLayoutEffect(() => {
    if (open) place()
  })

  useEffect(() => {
    if (!open) return
    const onPress = (e: Event) => {
      const t = e.target as Node
      if (menuRef.current?.contains(t) || anchorRef.current?.contains(t)) return
      onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
      anchorRef.current?.focus()
    }
    // Follow the button when the page or a scrolling panel moves under it.
    const onMove = (e: Event) => {
      if (e.target instanceof Node && menuRef.current?.contains(e.target)) return
      place()
    }
    document.addEventListener('mousedown', onPress, true)
    document.addEventListener('touchstart', onPress, true)
    document.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', onMove)
    window.addEventListener('scroll', onMove, true)
    return () => {
      document.removeEventListener('mousedown', onPress, true)
      document.removeEventListener('touchstart', onPress, true)
      document.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', onMove)
      window.removeEventListener('scroll', onMove, true)
    }
    // place and onClose only read refs and props at call time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  if (!open || !host) return null
  return createPortal(
    <div
      ref={menuRef}
      className={cx('dropdown-menu show', className)}
      style={{ position: 'fixed', top: 0, left: 0, zIndex: 1080 }}
      onClick={stop}
      onPointerDown={stop}
      onMouseDown={stop}
      onTouchStart={stop}
    >
      {children}
    </div>,
    host,
  )
}
