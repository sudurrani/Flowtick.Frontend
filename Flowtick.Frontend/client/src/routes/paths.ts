// Route builders, so links are not hand-assembled in every component.
export const paths = {
  dashboard: '/dashboard',
  myTasks: '/my-tasks',
  timesheet: '/timesheet',
  profile: '/profile',
  login: '/auth/login',
  invitation: '/invitation',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  backlog: (projectId: number) => `/project/${projectId}/backlog`,
  board: (projectId: number, boardId: number) => `/project/${projectId}/board/${boardId}`,
  settings: (projectId: number) => `/project/${projectId}/settings`,
  /**
   * Task page by key (BHA-12). Pass the project id when known: two projects can share a key prefix (live data has
   * two "BHA" projects), so the key alone does not always tell which project to load.
   */
  task: (taskKey: string, projectId?: number) => `/task/${encodeURIComponent(taskKey)}${projectId ? `?project=${projectId}` : ''}`,
}
