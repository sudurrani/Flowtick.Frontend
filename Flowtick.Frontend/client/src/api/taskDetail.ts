import { api } from '../lib/api'
import { apiDelete, apiGet, apiPost } from './http'

// One task with its comments, history and children: GET flowtick/tasks/{id} (checked live 2026-11-27), plus
// comments, attachments and watchers (legacy task-detail.js and board modal; writes not tested live).

export interface DetailComment {
  id: number
  /** HTML from the editor; always shown through RichHtml (sanitised). */
  html: string
  userId: number
  userName: string
  /** ISO timestamp (the gateway sends date "YYYY-MM-DD" and time "HH:mm" in UTC). */
  at: string
}

export interface DetailLog {
  userName: string
  colorCode: string
  at: string
  text: string
  changes: Array<{ field: string; from: string; to: string }>
}

export interface DetailChild {
  id: number
  key: string
  title: string
  typeId: number
  statusId: number
  assigneeId: number | null
}

export interface TaskDetail {
  id: number
  key: string
  title: string
  description: string
  typeId: number
  statusId: number
  assigneeId: number | null
  reviewerId: number | null
  reporterId: number | null
  parent: { id: number; key: string; title: string } | null
  /** Possible parents offered by the gateway (`linking.items`). */
  parentOptions: Array<{ id: number; key: string; title: string }>
  children: DetailChild[]
  comments: DetailComment[]
  logs: DetailLog[]
}

interface Ref {
  id?: number | null
  name?: string | null
  colorCode?: string | null
}
interface RawDetail {
  id: number
  code: string
  title: string
  description?: string | null
  type?: { id?: number } | null
  status?: { id?: number } | null
  assignee?: Ref | null
  reviewerId?: number | null
  reporterId?: number | null
  parent?: { id: number; code?: string; title?: string } | null
  linking?: { items?: Array<{ id: number; code: string; title: string }> | null } | null
  child?: Array<{ id: number; code: string; title: string; type?: { id?: number }; status?: { id?: number }; assignee?: Ref | null }> | null
  comments?: RawComment[] | null
  taskLogs?: Array<{ user?: Ref | null; createdDate?: string; description?: string | null; details?: Array<{ type?: string; from?: string | null; to?: string | null }> | null }> | null
}
interface RawComment {
  id: number
  comment?: string | null
  date?: string | null
  time?: string | null
  user?: Ref | null
}

function toComment(c: RawComment): DetailComment {
  const at = c.date ? `${c.date}T${(c.time ?? '00:00').slice(0, 5)}:00Z` : ''
  return { id: c.id, html: c.comment ?? '', userId: c.user?.id ?? 0, userName: (c.user?.name ?? '').trim(), at }
}

export async function getTaskDetail(taskId: number): Promise<TaskDetail> {
  const t = await apiGet<RawDetail>(`flowtick/tasks/${taskId}`)
  return {
    id: t.id,
    key: t.code,
    title: t.title,
    description: t.description ?? '',
    typeId: t.type?.id ?? 3,
    statusId: t.status?.id ?? 1,
    assigneeId: t.assignee?.id ?? null,
    reviewerId: t.reviewerId ?? null,
    reporterId: t.reporterId ?? null,
    parent: t.parent ? { id: t.parent.id, key: t.parent.code ?? '', title: t.parent.title ?? '' } : null,
    parentOptions: (t.linking?.items ?? []).map((i) => ({ id: i.id, key: i.code, title: i.title })),
    children: (t.child ?? []).map((c) => ({ id: c.id, key: c.code, title: c.title, typeId: c.type?.id ?? 3, statusId: c.status?.id ?? 1, assigneeId: c.assignee?.id ?? null })),
    comments: (t.comments ?? []).map(toComment),
    logs: (t.taskLogs ?? []).map((l) => ({
      userName: (l.user?.name ?? '').trim(),
      colorCode: l.user?.colorCode ?? '',
      at: l.createdDate ?? '',
      text: l.description ?? '',
      changes: (l.details ?? []).map((d) => ({ field: d.type ?? '', from: d.from ?? 'None', to: d.to ?? 'None' })),
    })),
  }
}

// ---------- comments ----------
export async function getComments(taskId: number): Promise<DetailComment[]> {
  const list = await apiGet<RawComment[]>(`flowtick/task/${taskId}/comments`)
  return (Array.isArray(list) ? list : []).map(toComment)
}
/** POST -> 201. No edit or delete endpoint exists. */
export const addComment = (taskId: number, html: string) => apiPost<unknown>(`flowtick/task/${taskId}/comments`, { comment: html })

// ---------- attachments ----------
export interface Attachment {
  id: number
  fileName: string
  storedName: string
  fileType: string
  at: string
}
export async function getAttachments(taskId: number): Promise<Attachment[]> {
  const list = await apiGet<Array<{ id: number; fileName: string; fileNewName: string; fileType?: string; date?: string; time?: string }>>(`flowtick/task/${taskId}/attachments`)
  return (Array.isArray(list) ? list : []).map((a) => ({ id: a.id, fileName: a.fileName, storedName: a.fileNewName, fileType: a.fileType ?? '', at: a.date ? `${a.date}T${(a.time ?? '00:00').slice(0, 5)}:00Z` : '' }))
}
/** Uploads one file (multipart: file, taskId). Legacy reads data.url or data.location back. */
export async function uploadAttachment(taskId: number, file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file, file.name)
  form.append('taskId', String(taskId))
  const res = await api.post<{ data?: { url?: string; location?: string }; url?: string; location?: string }>(`flowtick/task/${taskId}/attachments`, form)
  const d = res.data?.data ?? res.data
  const url = d?.url ?? d?.location ?? ''
  if (!url) return ''
  // A relative address is resolved against the gateway (images must be https to pass the sanitiser).
  try {
    return new URL(url, String(api.defaults.baseURL ?? '')).href
  } catch {
    return ''
  }
}
export const deleteAttachment = (taskId: number, attachmentId: number) => apiDelete<void>(`flowtick/task/${taskId}/attachments/${attachmentId}`)
/** Direct link (the gateway serves it without an auth header, as in the legacy page). */
export function attachmentUrl(taskId: number, a: Attachment): string {
  const base = String(api.defaults.baseURL ?? '')
  return `${base}flowtick/task/${taskId}/attachments/${a.id}/${encodeURIComponent(a.storedName)}/${encodeURIComponent(a.fileName)}`
}

// ---------- watchers (the current user from the token) ----------
export async function getWatchers(taskId: number): Promise<Array<{ id: number; name: string; colorCode: string }>> {
  const list = await apiGet<Array<{ id: number; name: string; colorCode?: string }>>(`flowtick/task/${taskId}/watchers`)
  return (Array.isArray(list) ? list : []).map((w) => ({ id: w.id, name: w.name, colorCode: w.colorCode ?? '' }))
}
export const watchTask = (taskId: number) => apiPost<unknown>(`flowtick/task/${taskId}/watchers`, {})
export const unwatchTask = (taskId: number) => apiDelete<void>(`flowtick/task/${taskId}/watchers`, { data: {} })
