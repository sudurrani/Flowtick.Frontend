import { useQuery } from '@tanstack/react-query'
import { getMyTasks } from '../api/myTasks'
import { getMyProjects, getProjectDetails, getProjectMembers, getProjectRoles } from '../api/projects'
import { getAttachments, getTaskDetail } from '../api/taskDetail'
import { getTimesheets } from '../api/timesheets'
import { getBacklog } from '../api/work'
import { getProfile } from '../api/user'
import { useSession } from '../components/auth/sessionContext'

// Shared queries. Keys are listed here so a change can refresh them (queryClient.invalidateQueries({ queryKey })).
export const queryKeys = {
  profile: ['me', 'profile'] as const,
  projects: ['me', 'projects'] as const,
  myTasks: ['me', 'tasks'] as const,
  roles: ['project-roles'] as const,
  project: (id: number) => ['project', id] as const,
  members: (id: number) => ['project', id, 'members'] as const,
  /** Raw GET project/{id}/backlog, shared by the Dashboard (sprint progress) and the Board (task -> sprint). */
  backlog: (id: number) => ['project', id, 'backlog'] as const,
  timesheets: ['me', 'timesheets'] as const,
  task: (id: number) => ['task', id] as const,
  attachments: (id: number) => ['task', id, 'attachments'] as const,
}

/** Calls that need a session only run once one exists (development can open pages signed out). */
function useSignedIn(): boolean {
  const { user, expired } = useSession()
  return !!user && !expired
}

/**
 * One definition of the backlog query, used with useQueries (Dashboard) and queryClient.fetchQuery (Board's
 * getProjectWork), so both read and fill the same cache entry and the call is made once per 30 s.
 */
export const backlogQuery = (projectId: number) => ({
  queryKey: queryKeys.backlog(projectId),
  queryFn: () => getBacklog(projectId),
  staleTime: 30_000,
})

export function useMyTasks() {
  const enabled = useSignedIn()
  return useQuery({ queryKey: queryKeys.myTasks, queryFn: getMyTasks, enabled, staleTime: 30_000 })
}

export function useProfile() {
  const enabled = useSignedIn()
  return useQuery({ queryKey: queryKeys.profile, queryFn: getProfile, enabled, staleTime: 5 * 60_000 })
}

export function useMyProjects() {
  const enabled = useSignedIn()
  return useQuery({ queryKey: queryKeys.projects, queryFn: getMyProjects, enabled, staleTime: 60_000 })
}

export function useProjectRoles() {
  const enabled = useSignedIn()
  return useQuery({ queryKey: queryKeys.roles, queryFn: getProjectRoles, enabled, staleTime: Infinity })
}

export function useProjectDetails(projectId: number) {
  const enabled = useSignedIn() && projectId > 0
  return useQuery({ queryKey: queryKeys.project(projectId), queryFn: () => getProjectDetails(projectId), enabled })
}

/** This month's attendance rows (GET ess/timesheets). */
export function useTimesheets() {
  const enabled = useSignedIn()
  return useQuery({ queryKey: queryKeys.timesheets, queryFn: getTimesheets, enabled, staleTime: 30_000 })
}

/** One task with description, comments, history and children (GET flowtick/tasks/{id}). Off while taskId is 0. */
export function useTaskDetail(taskId: number) {
  const enabled = useSignedIn() && taskId > 0
  return useQuery({ queryKey: queryKeys.task(taskId), queryFn: () => getTaskDetail(taskId), enabled, staleTime: 15_000 })
}

export function useTaskAttachments(taskId: number) {
  const enabled = useSignedIn() && taskId > 0
  return useQuery({ queryKey: queryKeys.attachments(taskId), queryFn: () => getAttachments(taskId), enabled })
}

export function useProjectMembers(projectId: number) {
  const enabled = useSignedIn() && projectId > 0
  return useQuery({ queryKey: queryKeys.members(projectId), queryFn: () => getProjectMembers(projectId), enabled, staleTime: 60_000 })
}
