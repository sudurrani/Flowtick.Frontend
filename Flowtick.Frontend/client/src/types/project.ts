export type BoardType = 'scrum' | 'kanban'

export type RoleName = 'Owner' | 'Admin' | 'Contributor' | 'Reader'

export interface Board {
  id: number
  name: string
  type: BoardType
}

/** A project member as returned inside `flowtick/projects/me` (users[]). */
export interface ProjectUser {
  id: number
  fullName: string
  colorCode: string
}

export interface Project {
  id: number
  name: string
  /** Short code used in task keys, e.g. ERP-101. */
  key: string
  /** Hex colour shown on the project avatar. */
  color: string
  description?: string
  category?: string
  /** ISO date (yyyy-mm-dd). */
  endDate?: string
  /** The signed-in user's role in this project. */
  role: RoleName
  boards: Board[]
  /** Task counts and members the dashboard cards show (the legacy API returns these on each project). */
  totalTasks?: number
  completedTasks?: number
  users?: ProjectUser[]
}

export interface ProjectMember {
  /** The user's id (GET flowtick/project/{id}/members returns userId). */
  id: number
  name: string
  email: string
  role: RoleName
  /** Role id on the gateway (project/roles). */
  roleId?: number
  colorCode: string
  /** Invited but not joined yet (status "Pending"). */
  pending?: boolean
}

export interface ProjectRole {
  id: number
  name: RoleName
}
