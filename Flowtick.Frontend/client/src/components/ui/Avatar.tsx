import type { CSSProperties } from 'react'
import { cx, getInitials } from '../../lib/format'

// Colours used when a person has none of their own, picked from their name so the same
// person always gets the same colour.
const FALLBACK_COLORS = ['#0f766e', '#6366f1', '#f59e0b', '#ec4899', '#10b981', '#8b5cf6', '#0ea5e9', '#ef4444']

function colorFor(seed: string): string {
  let hash = 0
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length]
}

interface AvatarProps {
  /** Full name; used for the initials, the tooltip and the fallback colour. */
  name?: string
  /** Use when only initials are known. */
  initials?: string
  color?: string
  /** Diameter in px. The letters scale with it. */
  size?: number
  /** Show the name as a tooltip (default on when a name is given). */
  title?: string
  className?: string
}

// A person's circular avatar. Decorative: the name is announced where the avatar is used.
export function Avatar({ name, initials, color, size = 28, title, className }: AvatarProps) {
  const text = initials ?? (name ? getInitials(name) : '')
  const background = color ?? colorFor(name ?? text)
  return (
    <span
      className={cx('ui-avatar', className)}
      style={{ '--size': `${size}px`, background } as CSSProperties}
      title={title ?? name}
      aria-hidden="true"
    >
      {text}
    </span>
  )
}

interface AvatarStackProps {
  people: Array<{ id: number | string; name: string; color?: string }>
  max?: number
  size?: number
}

// Overlapping avatars with a "+N" counter for the rest.
export function AvatarStack({ people, max = 3, size = 18 }: AvatarStackProps) {
  const shown = people.slice(0, max)
  const extra = people.length - shown.length
  return (
    <span className="ui-avatar-stack">
      {shown.map((p) => (
        <Avatar key={p.id} name={p.name} color={p.color} size={size} />
      ))}
      {extra > 0 && <Avatar initials={`+${extra}`} color="#94a3b8" size={size} title={`${extra} more`} />}
    </span>
  )
}

interface ProjectTileProps {
  name: string
  color: string
  size?: number
  /** Letter size in px; defaults to a share of the tile size. */
  fontSize?: number
}

// The rounded square with a project's first letter and colour (sidebar, breadcrumb, cards).
export function ProjectTile({ name, color, size = 20, fontSize }: ProjectTileProps) {
  return (
    <span
      className="ui-tile"
      style={{ '--size': `${size}px`, background: color, fontSize: fontSize ? `${fontSize}px` : undefined } as CSSProperties}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
