import type { Project, ProjectMember, ProjectRole, ProjectUser } from '../types/project'
import type { AppNotification, CurrentUser, UserStats } from '../types/user'

// Sample data for the design pass (Step 3). Step 4 replaces every export here with API calls:
//   projects      -> GET flowtick/projects/me
//   roles         -> GET flowtick/project/roles
//   members       -> GET flowtick/project/{id}/members
//   user          -> decoded from the JWT / GET flowtick/user/profile
// TODO (Step 4): remove this file.

export const mockUser: CurrentUser = {
  id: 1,
  name: 'Shahid Ullah',
  email: 'shahid.ullah@example.com',
  title: 'Project Manager',
}

// TODO (Step 4): needs an API for the signed-in user's task counts.
export const mockUserStats: UserStats = { myTasks: 12, inReview: 3, overdue: 2 }

const team: ProjectUser[] = [
  { id: 1, fullName: 'Shahid Ullah', colorCode: '#0f766e' },
  { id: 2, fullName: 'Muhammad Nauman', colorCode: '#6366f1' },
  { id: 3, fullName: 'Aman Ullah', colorCode: '#f59e0b' },
  { id: 4, fullName: 'Arif Ur Rehman', colorCode: '#ec4899' },
  { id: 5, fullName: 'M. Zeb', colorCode: '#0891b2' },
  { id: 6, fullName: 'Samar Gul', colorCode: '#8b5cf6' },
  { id: 7, fullName: 'Usman Said', colorCode: '#10b981' },
]

export const mockProjects: Project[] = [
  {
    id: 1,
    name: 'Fophex-ERP',
    key: 'ERP',
    totalTasks: 48,
    completedTasks: 35,
    users: team,
    color: '#0f766e',
    category: 'Software development',
    description: 'Internal ERP rollout for finance and inventory.',
    endDate: '2026-12-31',
    role: 'Owner',
    boards: [
      { id: 101, name: 'Default Scrum Board', type: 'scrum' },
      { id: 102, name: 'Support Kanban', type: 'kanban' },
    ],
  },
  {
    id: 2,
    name: 'LMS',
    key: 'LMS',
    totalTasks: 32,
    completedTasks: 28,
    users: team.slice(1, 5),
    color: '#6366f1',
    category: 'Software development',
    role: 'Admin',
    boards: [{ id: 201, name: 'LMS Scrum Board', type: 'scrum' }],
  },
  {
    id: 3,
    name: 'BHA Website',
    key: 'BHA',
    totalTasks: 27,
    completedTasks: 17,
    users: team.slice(0, 5),
    color: '#f59e0b',
    category: 'Design',
    role: 'Contributor',
    boards: [{ id: 301, name: 'BHA Main Board', type: 'kanban' }],
  },
  {
    id: 4,
    name: 'Flowtick Management',
    key: 'FTM',
    totalTasks: 20,
    completedTasks: 6,
    users: team.slice(0, 3),
    color: '#8b5cf6',
    category: 'Operations',
    role: 'Owner',
    boards: [{ id: 401, name: 'Project Log Board', type: 'scrum' }],
  },
  {
    id: 5,
    name: 'Marketing Q3',
    key: 'MKT',
    totalTasks: 0,
    completedTasks: 0,
    users: team.slice(3, 7),
    color: '#ec4899',
    category: 'Marketing',
    role: 'Reader',
    boards: [],
  },
]

export const mockRoles: ProjectRole[] = [
  { id: 1, name: 'Owner' },
  { id: 2, name: 'Admin' },
  { id: 3, name: 'Contributor' },
  { id: 4, name: 'Reader' },
]

const members: ProjectMember[] = [
  { id: 1, name: 'Shahid Ullah', email: 'shahid.ullah@example.com', role: 'Owner', colorCode: '#0f766e' },
  { id: 2, name: 'Muhammad Nauman', email: 'muhammad.nauman@example.com', role: 'Admin', colorCode: '#6366f1' },
  { id: 3, name: 'Aman Ullah', email: 'aman.ullah@example.com', role: 'Admin', colorCode: '#f59e0b' },
  { id: 4, name: 'Arif Ur Rehman', email: 'arif.rehman@example.com', role: 'Contributor', colorCode: '#ec4899' },
  { id: 5, name: 'M. Zeb', email: 'm.zeb@example.com', role: 'Contributor', colorCode: '#0891b2' },
  { id: 6, name: 'Samar Gul', email: 'samar.gul@example.com', role: 'Contributor', colorCode: '#8b5cf6' },
  { id: 7, name: 'Usman Said', email: 'usman.said@example.com', role: 'Reader', colorCode: '#10b981' },
]

export function getMockMembers(_projectId: number): ProjectMember[] {
  return members
}

export const mockNotifications: AppNotification[] = [
  {
    id: 1,
    title: 'Muhammad Nauman assigned you ERP-142',
    detail: 'Fix invoice rounding on partial payments',
    time: '12 min ago',
    unread: true,
  },
  {
    id: 2,
    title: 'Sprint 7 ends tomorrow',
    detail: 'Default Scrum Board · 4 tasks still open',
    time: '3 h ago',
    unread: true,
  },
  {
    id: 3,
    title: 'Aman Ullah commented on LMS-58',
    detail: '"Pushed the fix, ready for review."',
    time: 'Yesterday',
    unread: false,
  },
]
