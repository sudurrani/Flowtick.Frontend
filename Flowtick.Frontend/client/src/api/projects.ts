import type { Board, BoardType, Project, ProjectMember, ProjectRole, ProjectUser, RoleName } from '../types/project'
import { apiDelete, apiGet, apiPost, apiPut } from './http'

// Projects, members, roles and boards. Read shapes checked against the live gateway on 2026-11-27 with the test
// account; write calls follow the legacy code (not tested live: they change data).

// ---------- raw gateway shapes ----------
interface RawBoard {
  id: number
  name: string
  description?: string | null
  type: string // "Kanban" | "scrum" (mixed case on the gateway)
}
interface RawProject {
  id: number
  name: string
  description?: string | null
  color?: string | null
  key: string
  role?: { id: number; name: string } | null
  boards?: RawBoard[]
  users?: Array<{ fullName: string; colorCode?: string | null }>
  totalTasks?: number
  completedTasks?: number
}
interface RawProjectDetails {
  id: number
  name: string
  description?: string | null
  key: string
  color?: string | null
  category?: string | null
  endDate?: string | null
}
interface RawMember {
  userId: number
  user: string
  email: string
  colorCode?: string | null
  roleId: number
  role: string
  status?: string
}

// Projects without a colour get a stable one from their id, so the same project always looks the same.
const FALLBACK_COLORS = ['#0f766e', '#6366f1', '#f59e0b', '#8b5cf6', '#ec4899', '#0891b2', '#10b981', '#ef4444']
export const projectColor = (id: number, color?: string | null) => (color && color.trim()) || FALLBACK_COLORS[Math.abs(id) % FALLBACK_COLORS.length]

const ROLES: RoleName[] = ['Owner', 'Admin', 'Contributor', 'Reader']
export function toRoleName(name: string | null | undefined): RoleName {
  return ROLES.find((r) => r.toLowerCase() === (name ?? '').trim().toLowerCase()) ?? 'Reader'
}

export const toBoardType = (type: string): BoardType => (type.trim().toLowerCase() === 'scrum' ? 'scrum' : 'kanban')

function toBoard(b: RawBoard): Board {
  return { id: b.id, name: b.name, type: toBoardType(b.type) }
}

function toProject(p: RawProject): Project {
  // projects/me lists members without ids; they are only used for the avatar stacks.
  const users: ProjectUser[] = (p.users ?? []).map((u, i) => ({ id: -(i + 1), fullName: u.fullName.trim(), colorCode: u.colorCode || '' }))
  return {
    id: p.id,
    name: p.name,
    key: p.key,
    color: projectColor(p.id, p.color),
    description: p.description ?? undefined,
    role: toRoleName(p.role?.name),
    boards: (p.boards ?? []).map(toBoard),
    totalTasks: p.totalTasks ?? 0,
    completedTasks: p.completedTasks ?? 0,
    users,
  }
}

// ---------- reads ----------
/** The signed-in person's projects with their boards (GET flowtick/projects/me; the gateway answers 201). */
export async function getMyProjects(): Promise<Project[]> {
  const list = await apiGet<RawProject[]>('flowtick/projects/me')
  return Array.isArray(list) ? list.map(toProject) : []
}

export interface ProjectDetails {
  id: number
  name: string
  key: string
  description: string
  color: string
  category: string
  /** yyyy-mm-dd, or '' when not set (the gateway sends 0001-01-01). */
  endDate: string
}

export async function getProjectDetails(id: number): Promise<ProjectDetails> {
  const p = await apiGet<RawProjectDetails>(`flowtick/projects/${id}`)
  const end = p.endDate && !p.endDate.startsWith('0001') ? p.endDate.slice(0, 10) : ''
  return { id: p.id, name: p.name, key: p.key, description: p.description ?? '', color: projectColor(p.id, p.color), category: p.category ?? '', endDate: end }
}

export async function getProjectMembers(projectId: number): Promise<ProjectMember[]> {
  const list = await apiGet<RawMember[]>(`flowtick/project/${projectId}/members`)
  return (Array.isArray(list) ? list : []).map((m) => ({
    id: m.userId,
    name: m.user.trim(),
    email: m.email,
    role: toRoleName(m.role),
    roleId: m.roleId,
    colorCode: m.colorCode || '',
    pending: (m.status ?? '').toLowerCase() === 'pending',
  }))
}

export async function getProjectRoles(): Promise<ProjectRole[]> {
  const list = await apiGet<Array<{ id: number; description: string }>>('flowtick/project/roles')
  return (Array.isArray(list) ? list : []).map((r) => ({ id: r.id, name: toRoleName(r.description) }))
}

// ---------- writes (legacy shapes; not tested live) ----------
/** Body of create and update (legacy _CreateProjectModalPartialView: the same fields for both). */
export interface ProjectInput {
  name: string
  key: string
  description: string
  /** Any CSS colour; legacy sent "rgb(r, g, b)". */
  color: string
  /** "Software development" | "Design" | "Marketing" | "Operations" | "Other" */
  category: string
  projectLeadId?: number | null
  /** yyyy-mm-dd or null */
  endDate: string | null
}

/** POST flowtick/projects -> 201 (from inside the app; boards are created separately). */
export function createProject(input: ProjectInput): Promise<unknown> {
  return apiPost<unknown>('flowtick/projects', { ...input, projectLeadId: input.projectLeadId ?? null })
}

/** PUT flowtick/projects/{id} -> 204. */
export function updateProject(id: number, input: ProjectInput): Promise<void> {
  return apiPut<void>(`flowtick/projects/${id}`, { id, ...input, projectLeadId: input.projectLeadId ?? null })
}

/**
 * No legacy page deletes a project (its menu item had no handler). DELETE flowtick/projects/{id} is the REST
 * guess; if the gateway answers 404/405 the dialog says deleting is not available yet.
 */
export function deleteProject(id: number): Promise<void> {
  return apiDelete<void>(`flowtick/projects/${id}`)
}

/** POST flowtick/project/member/invite -> 201. `email` is a list (legacy _AddMemberModalPartialView). */
export function inviteMembers(projectId: number, emails: string[], roleId: number): Promise<void> {
  return apiPost<void>('flowtick/project/member/invite', { email: emails, projectId, roleId })
}

/** POST flowtick/project/{id}/boards -> 201. Legacy types: "scrum" | "kanban" | "simple". No rename/delete endpoint. */
export function createBoard(projectId: number, input: { name: string; description: string; type: BoardType }): Promise<void> {
  return apiPost<void>(`flowtick/project/${projectId}/boards`, input)
}
