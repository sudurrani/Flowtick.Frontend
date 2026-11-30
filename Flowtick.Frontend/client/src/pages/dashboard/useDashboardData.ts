import { useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import type { MyTask } from '../../api/myTasks'
import { toSprintSummaries, type SprintSummary } from '../../api/work'
import { useShell } from '../../components/shell/shellContext'
import { backlogQuery, useMyTasks } from '../../hooks/queries'
import { DONE_STATUS_ID, IN_PROGRESS_STATUS_ID, REVIEW_STATUS_ID, TODO_STATUS_ID } from '../../lib/taskMeta'
import { paths } from '../../routes/paths'
import type { Project } from '../../types/project'

// Everything the Dashboard shows comes from two sources: the signed-in person's tasks (GET flowtick/tasks) and the
// sprints of projects with a Scrum board (GET project/{id}/backlog). The gateway has no stats, trends, analytics,
// activity or notifications endpoints, so those sections are not shown (see README, "Future").

export interface MyWork {
  status: 'loading' | 'error' | 'ready'
  error: unknown
  retry: () => void
  all: MyTask[]
  /** Assigned to me, by status. */
  todo: MyTask[]
  inProgress: MyTask[]
  inReview: MyTask[]
  done: MyTask[]
  /** I am the reviewer and the task is waiting in Review. */
  toReview: MyTask[]
  /** I reported it, nobody is assigned and it is not done. */
  unassignedReported: MyTask[]
  /** Reported by me and still open. */
  reportedOpen: MyTask[]
}

export function useMyWork(): MyWork {
  const { user, projects } = useShell()
  const q = useMyTasks()
  return useMemo(() => {
    // Only tasks of projects the person is still a member of (projects/me), as on My Tasks, so the counts match.
    const known = new Set(projects.map((p) => p.id))
    const all = (q.data ?? []).filter((t) => known.has(t.projectId))
    const mine = all.filter((t) => t.assigneeId === user.id)
    const by = (statusId: number) => mine.filter((t) => t.statusId === statusId)
    return {
      status: q.isError ? 'error' : q.data ? 'ready' : 'loading',
      error: q.error,
      retry: () => void q.refetch(),
      all,
      todo: by(TODO_STATUS_ID),
      inProgress: by(IN_PROGRESS_STATUS_ID),
      inReview: by(REVIEW_STATUS_ID),
      done: by(DONE_STATUS_ID),
      toReview: all.filter((t) => t.reviewerId === user.id && t.statusId === REVIEW_STATUS_ID),
      unassignedReported: all.filter((t) => t.reporterId === user.id && !t.assigneeId && t.statusId !== DONE_STATUS_ID),
      reportedOpen: all.filter((t) => t.reporterId === user.id && t.statusId !== DONE_STATUS_ID),
    }
  }, [q, user.id, projects])
}

export interface ActiveSprint extends SprintSummary {
  project: Project
}

/** Active sprints of every project with a Scrum board (one backlog call per such project). */
export function useActiveSprints(): { sprints: ActiveSprint[]; loading: boolean; failed: boolean } {
  const { projects } = useShell()
  const scrumProjects = useMemo(() => projects.filter((p) => p.boards.some((b) => b.type === 'scrum')), [projects])
  const results = useQueries({
    // Same cache entry the Board reads (backlogQuery), so opening a Scrum board next does not call /backlog again.
    queries: scrumProjects.map((p) => ({ ...backlogQuery(p.id), select: toSprintSummaries })),
  })
  const sprints = results.flatMap((r, i) => (r.data ?? []).filter((s) => s.status === 'Active').map((s) => ({ ...s, project: scrumProjects[i] })))
  return { sprints, loading: results.some((r) => r.isPending), failed: results.some((r) => r.isError) }
}

/** Where a task opens: its page, with the project id (keys are not unique across projects). */
export const taskHref = (t: MyTask) => paths.task(t.code, t.projectId)
