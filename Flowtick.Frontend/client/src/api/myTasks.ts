import { apiGet } from './http'

// GET flowtick/tasks: the signed-in person's tasks across all projects (checked live 2026-11-27; the legacy
// Dashboard reads it for "Worked on"). Shape: { id, code, title, description, status { id, name },
// type { id, description, icon, iconCSS }, assignee { id, name }, reviewer { id, name }, reporter { id, name },
// epic { id, name } (id 0 = none), project { id, name } }.

export interface MyTask {
  id: number
  code: string
  title: string
  statusId: number
  typeId: number
  assigneeId: number | null
  assigneeName: string
  reviewerId: number | null
  reporterId: number | null
  epic: { id: number; name: string } | null
  projectId: number
  projectName: string
}

interface Ref {
  id?: number | null
  name?: string | null
}
interface RawMyTask {
  id: number
  code: string
  title: string
  status?: Ref
  type?: { id?: number }
  assignee?: Ref | null
  reviewer?: Ref | null
  reporter?: Ref | null
  epic?: Ref | null
  project?: Ref | null
}

const idOf = (r?: Ref | null) => (r && r.id ? r.id : null)

export async function getMyTasks(): Promise<MyTask[]> {
  const list = await apiGet<RawMyTask[]>('flowtick/tasks')
  return (Array.isArray(list) ? list : []).map((t) => ({
    id: t.id,
    code: t.code,
    title: t.title,
    statusId: t.status?.id ?? 1,
    typeId: t.type?.id ?? 3,
    assigneeId: idOf(t.assignee),
    assigneeName: t.assignee?.name?.trim() ?? '',
    reviewerId: idOf(t.reviewer),
    reporterId: idOf(t.reporter),
    epic: t.epic && t.epic.id ? { id: t.epic.id, name: t.epic.name ?? '' } : null,
    projectId: t.project?.id ?? 0,
    projectName: t.project?.name ?? '',
  }))
}
