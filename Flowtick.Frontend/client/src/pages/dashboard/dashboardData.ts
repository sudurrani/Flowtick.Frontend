// Sample data for the dashboard design pass (Step 3b), copied from the legacy page, which was
// hard-coded too. Only the project cards use the API today (`flowtick/projects/me`).
// TODO (Step 4): every export below needs a backend endpoint (stats, trends, analytics,
// activity, sprints, recent work, today's tasks, saved charts) or is dropped. Remove this file.

export interface Metric {
  id: string
  label: string
  value: string
  icon: string
  /** Last 12 points (oldest first) for the sparkline. */
  spark: number[]
  trend: { direction: 'up' | 'down'; text: string; good: boolean }
}

export const heroSummary = {
  dueToday: 5,
  activeSprints: 3,
  doneToday: 2,
  overdue: 3,
  sprintEndsInDays: 16,
  sprints: { value: '3', trend: '+1' },
  progress: { value: '70%', trend: '+8%' },
}

export const metrics: Metric[] = [
  { id: 'total', label: 'Total tasks', value: '124', icon: 'bi-list-check', spark: [96, 98, 101, 104, 108, 110, 112, 115, 118, 120, 122, 124], trend: { direction: 'up', text: '12%', good: true } },
  { id: 'done', label: 'Completed', value: '87', icon: 'bi-check-circle', spark: [58, 60, 62, 65, 68, 71, 74, 77, 80, 82, 85, 87], trend: { direction: 'up', text: '8%', good: true } },
  { id: 'overdue', label: 'Overdue', value: '12', icon: 'bi-exclamation-triangle', spark: [16, 15, 15, 14, 14, 13, 13, 13, 12, 12, 12, 12], trend: { direction: 'down', text: '3%', good: true } },
  { id: 'points', label: 'Story points', value: '142', icon: 'bi-lightning-charge', spark: [98, 104, 110, 114, 120, 124, 128, 131, 135, 138, 140, 142], trend: { direction: 'up', text: '18%', good: true } },
]

export const velocity = { labels: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'], points: [28, 32, 24, 36, 32, 38] }
export const completion = { labels: ['W1', 'W2', 'W3', 'W4'], percent: [18, 42, 65, 87] }
export const burndown = {
  labels: ['D1', 'D5', 'D10', 'D15', 'D20', 'D25', 'D30'],
  ideal: [40, 34, 28, 22, 16, 10, 0],
  actual: [40, 36, 30, 20, 18, 12, 6],
}

export interface ActivityItem {
  id: number
  initials: string
  color: string
  actor: string
  verb: string
  target: string
  tail?: string
  time: string
}

export const activity: ActivityItem[] = [
  { id: 1, initials: 'SU', color: '#0f766e', actor: 'You', verb: 'moved', target: 'ERP-29', tail: 'to Review', time: '2 min ago' },
  { id: 2, initials: 'MN', color: '#6366f1', actor: 'Muhammad Nauman', verb: 'completed', target: 'ERP-28', time: '18 min ago' },
  { id: 3, initials: 'AU', color: '#f59e0b', actor: 'Aman Ullah', verb: 'created', target: 'Sprint 4', time: '1 hr ago' },
  { id: 4, initials: 'AR', color: '#ec4899', actor: 'Arif Ur Rehman', verb: 'added tasks to', target: 'BHA Sprint 2', time: '3 hr ago' },
  { id: 5, initials: 'MN', color: '#6366f1', actor: 'Muhammad Nauman', verb: 'updated', target: 'LMS-14', tail: 'priority', time: '4 hr ago' },
]

export interface SprintRow {
  id: number
  name: string
  project: string
  progress: number
}

export const sprints: SprintRow[] = [
  { id: 1, name: 'Sprint 3', project: 'Fophex-ERP', progress: 67 },
  { id: 2, name: 'Sprint 2', project: 'LMS', progress: 45 },
  { id: 3, name: 'Sprint 1', project: 'BHA Website', progress: 88 },
]

export interface WorkItem {
  id: number
  icon: string
  title: string
  meta: string
  date: string
}

export type WhatsNextTab = 'worked' | 'viewed' | 'recommended'

export const whatsNextTabs: ReadonlyArray<{ id: WhatsNextTab; label: string }> = [
  { id: 'worked', label: 'Worked on' },
  { id: 'viewed', label: 'Viewed' },
  { id: 'recommended', label: 'Recommended' },
]

export const whatsNext: Record<WhatsNextTab, WorkItem[]> = {
  worked: [
    { id: 1, icon: 'bi-kanban', title: 'ERP-29 · VAT Return Module', meta: 'Fophex-ERP · Review', date: 'May 14' },
    { id: 2, icon: 'bi-bug', title: 'ERP-13 · Sale Order Report', meta: 'Fophex-ERP · Review', date: 'May 15' },
    { id: 3, icon: 'bi-star', title: 'FTM-11 · Release checklist', meta: 'Flowtick Management · In Progress', date: 'Jan 2026' },
  ],
  viewed: [
    { id: 4, icon: 'bi-bug', title: 'LMS-14 · Quiz timer rounding', meta: 'LMS · In Progress', date: 'May 12' },
    { id: 5, icon: 'bi-kanban', title: 'BHA-31 · Contact form copy', meta: 'BHA Website · To Do', date: 'May 11' },
  ],
  // Empty on purpose: shows the "nothing recommended" state, as in the legacy page.
  recommended: [],
}

export interface TodayTask {
  id: number
  title: string
  /** Key of the project the task belongs to (matches `Project.key`). */
  project: string
  due: string
  priority: 'High' | 'Med' | 'Low'
  done: boolean
}

export const tasksToday: TodayTask[] = [
  { id: 1, title: 'Fix login redirect bug', project: 'ERP', due: '11:00 AM', priority: 'High', done: false },
  { id: 2, title: 'Create epic for VAT module', project: 'ERP', due: '12:30 PM', priority: 'Med', done: true },
  { id: 3, title: 'Review Sale Order Report', project: 'ERP', due: '2:00 PM', priority: 'Med', done: false },
  { id: 4, title: 'Sprint 3 planning meeting', project: 'LMS', due: '3:30 PM', priority: 'Low', done: true },
  { id: 5, title: 'Deploy BHA Website hotfix', project: 'BHA', due: '5:00 PM', priority: 'High', done: false },
]

export type AttentionKind = 'overdue' | 'blocked' | 'at-risk'

export interface AttentionItem {
  id: number
  kind: AttentionKind
  title: string
  /** Task or sprint reference shown in monospace. */
  ref: string
  /** Key of the project (matches `Project.key`). */
  project: string
  detail: string
  /** Initials and colour of the person responsible. */
  owner: { initials: string; color: string }
  /** Where the row links to. TODO (Step 4): real task / sprint routes. */
  to: string
}

// TODO (Step 4): needs an endpoint that returns overdue, blocked and at-risk work across projects.
export const needsAttention: AttentionItem[] = [
  { id: 1, kind: 'overdue', title: 'Reconcile bank feed duplicates', ref: 'ERP-17', project: 'ERP', detail: '5 days overdue', owner: { initials: 'MN', color: '#6366f1' }, to: '/task/ERP-17' },
  { id: 2, kind: 'overdue', title: 'Quiz timer rounding', ref: 'LMS-14', project: 'LMS', detail: '2 days overdue', owner: { initials: 'AU', color: '#f59e0b' }, to: '/task/LMS-14' },
  { id: 3, kind: 'blocked', title: 'Contact form copy', ref: 'BHA-31', project: 'BHA', detail: 'Blocked by BHA-29', owner: { initials: 'AR', color: '#ec4899' }, to: '/task/BHA-31' },
  { id: 4, kind: 'at-risk', title: 'Sprint 2 may miss its goal', ref: 'Sprint 2', project: 'LMS', detail: '45% done, ends in 2 days', owner: { initials: 'MN', color: '#6366f1' }, to: '/project/2/backlog' },
]
/* ---------------- charts ---------------- */

export type ChartKind = 'bar' | 'line' | 'pie' | 'doughnut' | 'radar' | 'polarArea'
export type ChartSource = 'tasks' | 'sprints' | 'members' | 'projects'
export type ChartGroup = 'status' | 'priority' | 'assignee' | 'project' | 'type' | 'week'
export type ChartPalette = 'teal' | 'indigo' | 'amber' | 'red' | 'purple' | 'multi'

export const chartKinds: ReadonlyArray<{ id: ChartKind; label: string; icon: string }> = [
  { id: 'bar', label: 'Bar', icon: 'bi-bar-chart-fill' },
  { id: 'line', label: 'Line', icon: 'bi-graph-up' },
  { id: 'pie', label: 'Pie', icon: 'bi-pie-chart-fill' },
  { id: 'doughnut', label: 'Donut', icon: 'bi-circle-half' },
  { id: 'radar', label: 'Radar', icon: 'bi-hexagon' },
  { id: 'polarArea', label: 'Polar', icon: 'bi-bullseye' },
]

export const chartSources: ReadonlyArray<{ id: ChartSource; label: string; meta: string; color: string }> = [
  { id: 'tasks', label: 'Tasks', meta: '124 tasks · all projects', color: '#0f766e' },
  { id: 'sprints', label: 'Sprint velocity', meta: '6 sprints · story points', color: '#6366f1' },
  { id: 'members', label: 'Team workload', meta: '7 members · task count', color: '#f59e0b' },
  { id: 'projects', label: 'Project progress', meta: '5 projects · % complete', color: '#ef4444' },
]

export const chartGroups: ReadonlyArray<{ id: ChartGroup; label: string }> = [
  { id: 'status', label: 'Status' },
  { id: 'priority', label: 'Priority' },
  { id: 'assignee', label: 'Assignee' },
  { id: 'project', label: 'Project' },
  { id: 'type', label: 'Type' },
  { id: 'week', label: 'Week' },
]

export const chartPalettes: Record<ChartPalette, { name: string; colors: string[]; swatch: string }> = {
  teal: { name: 'Teal', colors: ['#0f766e', '#14b8a6', '#5eead4', '#134e4a', '#99f6e4', '#ccfbf1'], swatch: '#0f766e' },
  indigo: { name: 'Indigo', colors: ['#6366f1', '#818cf8', '#a5b4fc', '#4338ca', '#c7d2fe', '#ede9fe'], swatch: '#6366f1' },
  amber: { name: 'Amber', colors: ['#f59e0b', '#fbbf24', '#fde68a', '#d97706', '#fef3c7', '#fffbeb'], swatch: '#f59e0b' },
  red: { name: 'Red', colors: ['#ef4444', '#f87171', '#fca5a5', '#b91c1c', '#fee2e2', '#fff1f2'], swatch: '#ef4444' },
  purple: { name: 'Purple', colors: ['#8b5cf6', '#a78bfa', '#c4b5fd', '#6d28d9', '#ede9fe', '#f5f3ff'], swatch: '#8b5cf6' },
  multi: { name: 'Multi', colors: ['#0f766e', '#6366f1', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6'], swatch: 'linear-gradient(135deg,#0f766e,#6366f1,#f59e0b)' },
}

export interface Series {
  labels: string[]
  values: number[]
}

const tasksByGroup: Record<ChartGroup, Series> = {
  status: { labels: ['Done', 'In Progress', 'Review', 'To Do'], values: [87, 18, 12, 7] },
  priority: { labels: ['High', 'Medium', 'Low'], values: [38, 52, 34] },
  assignee: { labels: ['S. Ullah', 'M. Nauman', 'A. Ullah', 'A. Rehman', 'M. Zeb', 'S. Gul', 'U. Said'], values: [34, 26, 22, 18, 10, 8, 6] },
  project: { labels: ['Fophex', 'LMS', 'BHA', 'Flowtick'], values: [48, 22, 18, 21] },
  type: { labels: ['Task', 'Bug', 'Story', 'Epic'], values: [72, 28, 16, 8] },
  week: { labels: ['W1', 'W2', 'W3', 'W4'], values: [18, 26, 34, 46] },
}

// As in the legacy builder, the non-task sources ignore "group by" (their data is fixed).
const fixedBySource: Record<Exclude<ChartSource, 'tasks'>, Series> = {
  sprints: { labels: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'], values: [28, 32, 24, 36, 32, 38] },
  members: { labels: ['S. Ullah', 'M. Nauman', 'A. Ullah', 'A. Rehman', 'M. Zeb', 'S. Gul', 'U. Said'], values: [34, 26, 22, 18, 10, 8, 6] },
  projects: { labels: ['Fophex', 'LMS', 'BHA', 'Flowtick', 'Marketing'], values: [72, 88, 63, 30, 15] },
}

export function getSeries(source: ChartSource, group: ChartGroup): Series {
  return source === 'tasks' ? tasksByGroup[group] : fixedBySource[source]
}

export const sourceStats: Record<ChartSource, Array<{ value: number; label: string }>> = {
  tasks: [{ value: 87, label: 'Completed' }, { value: 25, label: 'In progress' }, { value: 12, label: 'Overdue' }],
  sprints: [{ value: 6, label: 'Sprints' }, { value: 186, label: 'Points' }, { value: 32, label: 'Avg velocity' }],
  members: [{ value: 4, label: 'Members' }, { value: 124, label: 'Assigned' }, { value: 31, label: 'Avg tasks' }],
  projects: [{ value: 5, label: 'Projects' }, { value: 58, label: 'Avg % done' }, { value: 3, label: 'Active sprints' }],
}

export interface ChartSpec {
  id: string
  title: string
  subtitle: string
  kind: ChartKind
  source: ChartSource
  group: ChartGroup
  palette: ChartPalette
}

/** The three charts the legacy dashboard starts with. */
export const defaultCharts: ChartSpec[] = [
  { id: 'default-status', title: 'Task Status', subtitle: 'Fophex-ERP · Donut', kind: 'doughnut', source: 'tasks', group: 'status', palette: 'multi' },
  { id: 'default-velocity', title: 'Sprint Velocity', subtitle: 'All projects · Bar', kind: 'bar', source: 'sprints', group: 'status', palette: 'teal' },
  { id: 'default-priority', title: 'Priority Split', subtitle: 'Open tasks · Pie', kind: 'pie', source: 'tasks', group: 'priority', palette: 'multi' },
]

/* ---------------- overview filters ---------------- */

export type DateRange = '7d' | '30d' | '90d'

export const rangeOptions: ReadonlyArray<{ id: DateRange; label: string; days: number }> = [
  { id: '7d', label: 'Last 7 days', days: 7 },
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
]

export interface DashboardFilters {
  projectId: number | 'all'
  range: DateRange
}

export const defaultFilters: DashboardFilters = { projectId: 'all', range: '30d' }
