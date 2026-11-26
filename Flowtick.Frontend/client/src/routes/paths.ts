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
  task: (taskId: number | string) => `/task/${taskId}`,
}
