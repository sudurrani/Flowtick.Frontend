import type { RoleName } from '../../types/project'

// Presentation for each role. The API only returns id + name, so icon and blurb live here
// (same mapping the legacy getRoleCallBack used).
export const roleMeta: Record<RoleName, { icon: string; color: string; description: string }> = {
  Owner: { icon: 'bi-award', color: '#b45309', description: 'Full project control' },
  Admin: { icon: 'bi-shield-check', color: '#0f766e', description: 'Manages team and settings' },
  Contributor: { icon: 'bi-kanban', color: '#4f46e5', description: 'Handles assigned work items' },
  Reader: { icon: 'bi-eye', color: '#64748b', description: 'View-only access' },
}
