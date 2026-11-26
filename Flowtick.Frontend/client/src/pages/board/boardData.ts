import type {
  BoardStatus,
  BoardTask,
  Priority,
  Sprint,
  TaskComment,
  TaskHistoryEntry,
  TaskType,
  WorkLogEntry,
} from '../../types/board'

// Sample data for the Board design pass (Step 3c). Step 4 replaces it with the API:
//   statuses -> GET flowtick/task/statuses          task types -> GET flowtick/task/types
//   tasks    -> GET flowtick/project/{id}/sprint/{sprintId}/tasks/{scrum|kanban}
//   sprints  -> GET flowtick/project/{id}/sprints   status change -> PUT flowtick/tasks/{id}/status
//   assignee -> PUT flowtick/tasks/{id}/assignee    create -> POST flowtick/project/{id}/tasks
// TODO (Step 4): remove this file.

export const taskTypes: TaskType[] = [
  // Icons and colours follow the legacy app: purple bolt, blue check boxes, linked circles, red bug.
  { id: 1, name: 'Task', icon: 'bi-check-square', color: '#2563eb' },
  { id: 2, name: 'Bug', icon: 'bi-bug', color: '#dc2626' },
  { id: 3, name: 'Story', icon: 'bi-check2-square', color: '#3b82f6' },
  { id: 4, name: 'Epic', icon: 'bi-lightning', color: '#8b5cf6' },
  { id: 5, name: 'Sub-task', icon: 'bi-bezier2', color: '#3b82f6' },
]

/** Types a user can create from the board (sub-tasks are created from inside a task). */
export const creatableTypes = taskTypes.filter((t) => t.name !== 'Sub-task')

export const boardStatuses: BoardStatus[] = [
  { id: 1, name: 'To Do', color: '#6366f1' },
  { id: 2, name: 'In Progress', color: '#f59e0b' },
  { id: 3, name: 'Review', color: '#0ea5e9' },
  { id: 4, name: 'Done', color: '#10b981' },
]

export const priorities: Priority[] = ['High', 'Medium', 'Low']

export const priorityColors: Record<Priority, string> = { High: '#dc2626', Medium: '#d97706', Low: '#64748b' }

/** The status that counts a task (or sub-task) as finished. */
export const DONE_STATUS_ID = 4

/** An ISO date n days from today, so "days left" always looks sensible in the sample data. */
function dayOffset(n: number): string {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + n)
  const pad = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function sprint(id: number, name: string, status: Sprint['status'], from: number, to: number, goal: string, capacity: number, leadId: number): Sprint {
  return { id, name, status, startDate: dayOffset(from), endDate: dayOffset(to), goal, capacity, leadId, description: '' }
}

/** Starting sprints per project (the app copies this into the shared project store). */
export const sprintsByProject: Record<number, Sprint[]> = {
  1: [
    sprint(11, 'Sprint 1', 'Completed', -58, -45, 'Chart of accounts and opening balances', 36, 1),
    sprint(12, 'Sprint 2', 'Completed', -44, -31, 'Currency handling and rate sync', 40, 2),
    sprint(13, 'Sprint 3', 'Active', -9, 5, 'VAT returns and reporting foundations', 42, 1),
    sprint(14, 'Sprint 4', 'Planned', 6, 20, 'Multi-currency invoicing', 38, 2),
  ],
  2: [
    sprint(21, 'Sprint 1', 'Completed', -34, -21, 'Course catalogue and enrolment', 30, 2),
    sprint(22, 'Sprint 2', 'Active', -10, 4, 'Imports and certificates', 34, 2),
  ],
  4: [sprint(41, 'Sprint 1', 'Active', -6, 8, 'Release readiness', 20, 1)],
}
// [boardId, sprintId, key, title, typeId, priority, statusId, assigneeId, parentKey, subtasks as [title, statusId][]]
type Row = [number, number | null, string, string, number, Priority, number, number | null, string?, Array<[string, number]>?]

const rows: Row[] = [
  // Fophex-ERP, Default Scrum Board
  [101, 13, 'ERP-1', 'VAT & tax compliance', 4, 'High', 2, 1],
  [101, 13, 'ERP-2', 'Reporting suite', 4, 'Medium', 1, 4],
  [101, 13, 'ERP-13', 'Sale Order Report', 1, 'Medium', 3, 2, 'ERP-2'],
  [101, 13, 'ERP-17', 'Reconcile bank feed duplicates', 2, 'High', 2, 2],
  [101, 13, 'ERP-28', 'Tax code lookup endpoint', 1, 'Medium', 4, 2, 'ERP-1'],
  [101, 13, 'ERP-29', 'VAT Return Module', 3, 'High', 3, 1, 'ERP-1', [['Draft return layout', 4], ['Validate totals', 4], ['Submit to tax portal', 2], ['Write user guide', 1]]],
  [101, 13, 'ERP-31', 'Fix login redirect bug', 2, 'High', 2, 1],
  [101, 13, 'ERP-32', 'Invoice PDF layout', 1, 'Low', 1, 3],
  [101, 13, 'ERP-35', 'Create epic for VAT module', 1, 'Medium', 4, 1],
  [101, 13, 'ERP-36', 'Customer statement export', 3, 'Medium', 1, 4, 'ERP-2'],
  [101, 13, 'ERP-37', 'Audit log retention setting', 1, 'Low', 1, 3],
  [101, 13, 'ERP-38', 'Rounding on partial payments', 2, 'High', 4, 2],
  // More Sprint 3 work, so the columns are tall enough to scroll on their own
  [101, 13, 'ERP-60', 'Supplier payment reminders', 3, 'Medium', 1, 3, 'ERP-2'],
  [101, 13, 'ERP-61', 'Import bank CSV with semicolons', 2, 'Medium', 1, 2],
  [101, 13, 'ERP-62', 'Keyboard shortcuts for journal entry', 1, 'Low', 1, 4],
  [101, 13, 'ERP-63', 'Aged receivables report', 3, 'High', 1, 1, 'ERP-2'],
  [101, 13, 'ERP-64', 'Translate invoice footer (Arabic)', 1, 'Low', 1, 3],
  [101, 13, 'ERP-65', 'Credit note numbering', 1, 'Medium', 1, 2],
  [101, 13, 'ERP-66', 'Tax summary tooltip copy', 1, 'Low', 1, null],
  [101, 13, 'ERP-67', 'Stock valuation with FIFO', 3, 'High', 2, 3],
  [101, 13, 'ERP-68', 'Fix time zone on due dates', 2, 'Medium', 2, 2],
  [101, 13, 'ERP-69', 'Approval workflow for bills', 3, 'High', 2, 1, undefined, [['Define approval levels', 4], ['Email approvers', 2], ['Audit trail', 1]]],
  [101, 13, 'ERP-70', 'Speed up trial balance query', 1, 'Medium', 2, 4],
  [101, 13, 'ERP-71', 'Journal entry validation', 1, 'Medium', 3, 2],
  [101, 13, 'ERP-72', 'Supplier ledger export', 1, 'Low', 3, 3],
  [101, 13, 'ERP-73', 'Fix rounding in multi-line discounts', 2, 'High', 3, 1],
  [101, 13, 'ERP-74', 'Upgrade PDF library', 1, 'Low', 4, 1],
  [101, 13, 'ERP-75', 'Fix invoice date picker', 2, 'Medium', 4, 2],
  [101, 13, 'ERP-76', 'Customer credit limit field', 3, 'Medium', 4, 3],
  [101, 13, 'ERP-77', 'Remove unused permissions', 1, 'Low', 4, 4],
  [101, 12, 'ERP-20', 'Chart of accounts import', 3, 'Medium', 4, 2],
  [101, 12, 'ERP-21', 'Opening balances wizard', 1, 'Medium', 4, 3],
  [101, 12, 'ERP-22', 'Currency rate sync', 1, 'Low', 4, 1],
  [101, 14, 'ERP-40', 'Multi-currency invoices', 3, 'High', 1, 1],
  [101, 14, 'ERP-41', 'Bank statement matching rules', 3, 'Medium', 1, 2],
  [101, 14, 'ERP-42', 'Recurring invoice scheduler', 1, 'Medium', 1, null],
  // Fophex-ERP, Support Kanban
  [102, null, 'ERP-50', 'Customer cannot reset password', 2, 'High', 2, 3],
  [102, null, 'ERP-51', 'Export is slow for large ledgers', 2, 'Medium', 1, 2],
  [102, null, 'ERP-52', 'Add VAT number to supplier form', 1, 'Low', 3, 4],
  [102, null, 'ERP-53', 'Update onboarding guide', 1, 'Low', 4, 1],
  [102, null, 'ERP-54', 'Duplicate email on invite', 2, 'Medium', 2, 3],
  [102, null, 'ERP-55', 'Footer clipped on printouts', 2, 'Low', 1, 4],
  // LMS, LMS Scrum Board
  [201, 22, 'LMS-14', 'Quiz timer rounding', 2, 'Medium', 2, 3],
  [201, 22, 'LMS-18', 'Course progress bar', 3, 'Medium', 3, 2],
  [201, 22, 'LMS-19', 'Certificate template', 1, 'Low', 1, 4],
  [201, 22, 'LMS-21', 'Import students from CSV', 3, 'High', 2, 2, undefined, [['Parse CSV columns', 4], ['Duplicate detection', 2], ['Import report', 1]]],
  [201, 22, 'LMS-22', 'Instructor dashboard filters', 1, 'Medium', 1, 3],
  [201, 22, 'LMS-23', 'Fix video resume position', 2, 'High', 4, 2],
  [201, 22, 'LMS-24', 'Email reminders for deadlines', 3, 'Medium', 1, null],
  [201, 22, 'LMS-25', 'Update password rules', 1, 'Low', 4, 1],
  [201, 21, 'LMS-10', 'Course catalogue page', 3, 'Medium', 4, 2],
  [201, 21, 'LMS-11', 'Enrol button states', 1, 'Low', 4, 3],
  // BHA Website, BHA Main Board (kanban)
  [301, null, 'BHA-29', 'Homepage hero redesign', 3, 'High', 2, 3],
  [301, null, 'BHA-31', 'Contact form copy', 1, 'Medium', 1, 4],
  [301, null, 'BHA-32', 'Replace stock photos', 1, 'Low', 1, 4],
  [301, null, 'BHA-33', 'Mobile menu overlap', 2, 'High', 3, 3],
  [301, null, 'BHA-34', 'Deploy BHA Website hotfix', 1, 'High', 2, 1],
  [301, null, 'BHA-35', 'Meta descriptions', 1, 'Low', 4, 3],
  [301, null, 'BHA-36', 'Cookie banner', 3, 'Medium', 4, 1],
  [301, null, 'BHA-37', 'Sitemap submission', 1, 'Low', 1, 2],
  // Flowtick Management, Project Log Board
  [401, 41, 'FTM-9', 'Release checklist sign-off', 1, 'High', 3, 1],
  [401, 41, 'FTM-10', 'Status page copy', 1, 'Low', 1, 2],
  [401, 41, 'FTM-12', 'Backup restore drill', 3, 'Medium', 2, 1],
  [401, 41, 'FTM-13', 'On-call rota', 1, 'Medium', 4, 4],
  [401, 41, 'FTM-14', 'Incident report template', 1, 'Low', 4, 1],
  [401, 41, 'FTM-15', 'Vendor contracts review', 1, 'Medium', 1, 1],
  // Backlog: scrum-board tasks that are not in any sprint yet
  [101, null, 'ERP-80', 'Fixed asset depreciation schedule', 3, 'High', 1, null],
  [101, null, 'ERP-81', 'Role-based report access', 3, 'Medium', 1, 2],
  [101, null, 'ERP-82', 'Bulk import of suppliers', 1, 'Medium', 1, null],
  [101, null, 'ERP-83', 'Dashboard widget for cash position', 3, 'Low', 1, 4],
  [101, null, 'ERP-84', 'Fix tooltip overlap on small screens', 2, 'Low', 1, 3],
  [101, null, 'ERP-85', 'Accessibility pass on forms', 1, 'Medium', 1, 1],
  [101, null, 'ERP-86', 'Customer portal for statements', 4, 'High', 1, null],
  [101, null, 'ERP-87', 'Archive old fiscal years', 1, 'Low', 1, 2],
  [201, null, 'LMS-30', 'Gradebook export to Excel', 3, 'Medium', 1, 3],
  [201, null, 'LMS-31', 'Dark mode for the lesson player', 3, 'Low', 1, null],
  [201, null, 'LMS-32', 'Fix quiz retake counter', 2, 'High', 1, 2],
  [201, null, 'LMS-33', 'Instructor announcements', 3, 'Medium', 1, 4],
  [201, null, 'LMS-34', 'Course bundles and discounts', 4, 'Medium', 1, null],
  [401, null, 'FTM-20', 'Quarterly access review', 1, 'Medium', 1, 1],
  [401, null, 'FTM-21', 'Automate status page updates', 3, 'Low', 1, 2],
  [401, null, 'FTM-22', 'Disaster recovery plan document', 1, 'High', 1, null],
  [401, null, 'FTM-23', 'Vendor risk scoring', 3, 'Medium', 1, 4],
]

const labelPool: Record<number, string[]> = { 2: ['regression'], 3: ['customer-facing'], 4: ['roadmap'] }

/** Sample effort figures so the design shows on-track, over-estimate and no-estimate tasks. */
const estimateSteps = [2, 3, 4, 6, 8, 12]
const kanbanBoardIds = [102, 301]

function sampleEffort(n: number, typeId: number, statusId: number, sprintId: number | null, boardId: number) {
  // Epics group other work, so they carry no estimate of their own.
  const estimateHours = typeId === 4 ? null : estimateSteps[n % estimateSteps.length]
  let spentHours = 0
  if (estimateHours !== null) {
    const share = statusId === 1 ? 0 : statusId === 2 ? 0.5 : statusId === 3 ? 0.9 : 1
    const over = n % 5 === 0 && statusId > 1 ? 1.4 : 1
    spentHours = Math.round(estimateHours * share * over * 2) / 2
  }
  // Kanban work has no sprint, so it carries its own due date (some already late). Scrum tasks use the sprint end.
  const dueDate = kanbanBoardIds.includes(boardId) && sprintId === null ? dayOffset((n % 9) - 3) : null
  return { estimateHours, spentHours, dueDate }
}

function toTask(row: Row, all: Row[]): BoardTask {
  const [boardId, sprintId, key, title, typeId, priority, statusId, assigneeId, parentKey, subs] = row
  const parentRow = parentKey ? all.find((r) => r[2] === parentKey) : undefined
  const n = Number(key.split('-')[1]) || 0
  return {
    ...sampleEffort(n, typeId, statusId, sprintId, boardId),
    key,
    title,
    typeId,
    priority,
    statusId,
    sprintId,
    boardId,
    assigneeId,
    reviewerId: assigneeId === 1 ? 2 : 1,
    reporterId: n % 3 === 0 ? 1 : 2 + (n % 2), // a mix of reporters, so "Reported by me" is a short list
    labels: labelPool[typeId] ?? [],
    parent: parentRow ? { key: parentRow[2], title: parentRow[3] } : undefined,
    subtasks: (subs ?? []).map(([subTitle, subStatus], i) => ({ key: `${key}.${i + 1}`, title: subTitle, statusId: subStatus })),
    description: `${title}. Describe the goal, the acceptance criteria and anything the reviewer should check.`,
  }
}

/** Every sample task, for the shared project store. */
export function getAllTasks(): BoardTask[] {
  return rows.map((r) => toTask(r, rows))
}

export function getTaskByKey(key: string): BoardTask | undefined {
  const row = rows.find((r) => r[2] === key)
  return row ? toTask(row, rows) : undefined
}

/* ---- activity shown in the task panel (made up from the task, same for every task) ---- */

export function getComments(): TaskComment[] {
  return [
    { id: 1, authorId: 2, text: 'I pushed the first pass. Can you check the totals against last month?', time: '2 days ago', age: 2880 },
    { id: 2, authorId: 3, text: 'Looks right to me. One small thing on the rounding, noted in the description.', time: 'Yesterday', age: 1440 },
  ]
}

export function getHistory(): TaskHistoryEntry[] {
  return [
    { id: 1, authorId: 1, text: 'created this task', time: '5 days ago', age: 7200 },
    { id: 2, authorId: 1, text: 'updated this task', time: '3 days ago', age: 4320, changes: [{ field: 'Status', from: 'To Do', to: 'In Progress' }] },
    { id: 3, authorId: 2, text: 'updated this task', time: '2 days ago', age: 2900, changes: [{ field: 'Priority', from: 'Medium', to: 'High' }, { field: 'Reviewer', from: 'None', to: 'Shahid Ullah' }] },
  ]
}

/** The task's work log. With `totalHours` the entries add up to it (so the feed matches the task's Time spent). */
export function getWorkLog(totalHours?: number): WorkLogEntry[] {
  if (totalHours !== undefined) {
    if (totalHours <= 0) return []
    const first = Math.min(totalHours, Math.max(0.5, Math.round(totalHours * 0.65 * 2) / 2))
    const rest = Math.round((totalHours - first) * 2) / 2
    const entries: WorkLogEntry[] = [{ id: 1, authorId: 1, hours: first, note: 'Initial implementation', time: '3 days ago', age: 4300 }]
    if (rest > 0) entries.push({ id: 2, authorId: 2, hours: rest, note: 'Review and fixes', time: 'Yesterday', age: 1300 })
    return entries
  }
  return [
    { id: 1, authorId: 1, hours: 3, note: 'Initial implementation', time: '3 days ago', age: 4300 },
    { id: 2, authorId: 2, hours: 1.5, note: 'Review and fixes', time: 'Yesterday', age: 1300 },
  ]
}
