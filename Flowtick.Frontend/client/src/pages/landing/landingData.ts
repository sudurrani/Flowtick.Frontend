// Static content for the landing page. Edit copy here, not in the components.

export interface NavLink {
  id: string
  label: string
}

export const navLinks: NavLink[] = [
  { id: 'features', label: 'Features' },
  { id: 'product', label: 'Product' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'story', label: 'Our story' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
]

// ── Kanban sample data (hero + product showcase) ─────────────────────────────
export interface Avatar {
  letter: string
  color: string
}
export type TagKind = 'design' | 'dev' | 'bug' | 'review'
export interface KanbanCardData {
  tag: TagKind
  tagLabel: string
  title: string
  meta: string
  metaIcon?: boolean
  avatars: Avatar[]
}
export interface KanbanColumnData {
  title: string
  cards: KanbanCardData[]
}

const av = (letter: string, color: string): Avatar => ({ letter, color })

export const heroColumns: KanbanColumnData[] = [
  {
    title: 'To Do',
    cards: [
      { tag: 'design', tagLabel: 'Design', title: 'Redesign landing page', meta: 'Nov 28', metaIcon: true, avatars: [av('A', '#0d9488'), av('M', '#0891b2')] },
      { tag: 'dev', tagLabel: 'Dev', title: 'API integration', meta: 'Dec 02', metaIcon: true, avatars: [av('R', '#7c3aed')] },
    ],
  },
  {
    title: 'In Progress',
    cards: [
      { tag: 'dev', tagLabel: 'Dev', title: 'Build dashboard UI', meta: 'Nov 26', metaIcon: true, avatars: [av('S', '#0d9488'), av('J', '#ea580c')] },
      { tag: 'design', tagLabel: 'Design', title: 'Mobile wireframes', meta: 'Nov 27', metaIcon: true, avatars: [av('K', '#0891b2')] },
    ],
  },
  {
    title: 'Review',
    cards: [
      { tag: 'review', tagLabel: 'Review', title: 'Email templates', meta: 'Nov 25', metaIcon: true, avatars: [av('T', '#d97706')] },
      { tag: 'bug', tagLabel: 'Bug', title: 'Fix auth redirect', meta: 'Nov 25', metaIcon: true, avatars: [av('P', '#7c3aed')] },
    ],
  },
]

export const showcaseColumns: KanbanColumnData[] = [
  {
    title: 'To Do',
    cards: [
      { tag: 'design', tagLabel: 'Design', title: 'Brand style guide', meta: 'FT-41', avatars: [av('A', '#0d9488')] },
      { tag: 'dev', tagLabel: 'Dev', title: 'Notification settings', meta: 'FT-44', avatars: [av('R', '#7c3aed')] },
    ],
  },
  {
    title: 'In Progress',
    cards: [
      { tag: 'dev', tagLabel: 'Dev', title: 'Sprint report page', meta: 'FT-38', avatars: [av('J', '#ea580c')] },
      { tag: 'design', tagLabel: 'Design', title: 'Mobile wireframes', meta: 'FT-36', avatars: [av('K', '#0891b2')] },
    ],
  },
  {
    title: 'Review',
    cards: [{ tag: 'bug', tagLabel: 'Bug', title: 'Fix auth redirect', meta: 'FT-33', avatars: [av('P', '#7c3aed')] }],
  },
  {
    title: 'Done',
    cards: [
      { tag: 'dev', tagLabel: 'Dev', title: 'CI/CD pipeline', meta: 'FT-29', avatars: [av('N', '#16a34a')] },
      { tag: 'review', tagLabel: 'Review', title: 'Email templates', meta: 'FT-30', avatars: [av('T', '#d97706')] },
    ],
  },
]

// ── Use cases ────────────────────────────────────────────────────────────────
export interface UseCase {
  icon: string
  title: string
  text: string
  linkLabel: string
  href: string
}
export const useCases: UseCase[] = [
  { icon: 'code-slash', title: 'Software teams', text: 'Run Scrum sprints, groom the backlog and track bugs from report to release in one place.', linkLabel: 'See boards & sprints', href: '#product' },
  { icon: 'palette', title: 'Design & marketing', text: 'Move campaigns and creative work through your own review stages with clear owners and deadlines.', linkLabel: 'See custom workflows', href: '#features' },
  { icon: 'buildings', title: 'Agencies & services', text: 'Keep every client project separate, assign roles per project and log hours for reporting.', linkLabel: 'See timesheets', href: '#product' },
  { icon: 'rocket-takeoff', title: 'Startups', text: 'Start free, invite the whole team and grow into paid storage and support only when you need it.', linkLabel: 'See pricing', href: '#pricing' },
]

// ── Features (bento) ─────────────────────────────────────────────────────────
export interface Feature {
  icon: string
  title: string
  text: string
  wide?: boolean
  chips?: { label: string; teal?: boolean }[]
}
export const features: Feature[] = [
  { icon: 'kanban', title: 'Kanban & Scrum boards', wide: true, text: 'Create unlimited boards per project. Use Kanban for continuous flow or Scrum for sprint-based delivery, and switch whenever your team needs to.', chips: [{ label: 'Kanban', teal: true }, { label: 'Scrum', teal: true }, { label: 'Drag & drop' }] },
  { icon: 'list-task', title: 'Backlog & sprint planning', wide: true, text: 'Groom your backlog, plan sprints and move work in with a couple of clicks. Keep every sprint scoped and visible.', chips: [{ label: 'Backlog', teal: true }, { label: 'Sprints', teal: true }, { label: 'Story points' }] },
  { icon: 'diagram-3', title: 'Custom workflows', text: 'Define your own stages and transitions to match exactly how your team works.' },
  { icon: 'check2-circle', title: 'Rich task management', text: 'Descriptions, due dates, attachments, labels, priorities, comments and full history on every task.' },
  { icon: 'clock-history', title: 'Timesheets', text: 'Log work against tasks and review hours per person and per project.' },
  { icon: 'people', title: 'Team collaboration', text: 'Invite unlimited members, assign roles and keep everyone aligned in one shared workspace.' },
  { icon: 'shield-check', title: 'Roles & permissions', text: 'Control access at every level with owners, editors and viewers across projects.' },
  { icon: 'bell', title: 'Smart notifications', text: 'Get notified about what matters: assignments, reviews and completed work, without the noise.' },
]

export const stats = [
  { value: '515+', label: 'Active teams' },
  { value: 'Unlimited', label: 'Projects & members' },
  { value: '99.99%', label: 'Uptime' },
  { value: '4.9/5', label: 'Customer rating' },
]

// ── Product showcase ─────────────────────────────────────────────────────────
export type ShowcaseTabId = 'board' | 'backlog' | 'timesheet'
export interface ShowcaseTab {
  id: ShowcaseTabId
  label: string
  icon: string
  heading: string
  text: string
  bullets: string[]
}
export const showcaseTabs: ShowcaseTab[] = [
  { id: 'board', label: 'Board', icon: 'kanban', heading: 'See the whole sprint at a glance', text: 'Drag cards across columns, filter by assignee and open any task in a detailed view without leaving the board.', bullets: ['Kanban and Scrum board types', 'Task types, priorities and labels', 'Quick create from any column'] },
  { id: 'backlog', label: 'Backlog', icon: 'list-task', heading: 'Plan sprints from a clean backlog', text: 'Group work into sprints, track status and keep your next iteration scoped before it starts.', bullets: ['Create and confirm sprints', 'Move tasks between backlog and sprint', 'Status and assignee at a glance'] },
  { id: 'timesheet', label: 'Timesheet', icon: 'clock-history', heading: 'Know where the hours go', text: 'Log time against tasks and review totals by person, task and date range, ready for reporting.', bullets: ['Date-range filtering', 'Hours per task and per member', 'Estimated vs. logged at a glance'] },
]

export type StatusKind = 'todo' | 'prog' | 'rev' | 'done'
export interface BacklogRow {
  key: string
  title: string
  assignee: string
  status: StatusKind
  statusLabel: string
  points: number
}
export const backlogSprint = {
  name: 'Sprint 12 · Nov 17 – Nov 28',
  rows: [
    { key: 'FT-38', title: 'Sprint report page', assignee: 'Jamal', status: 'prog', statusLabel: 'In Progress', points: 5 },
    { key: 'FT-33', title: 'Fix auth redirect', assignee: 'Priya', status: 'rev', statusLabel: 'Review', points: 2 },
    { key: 'FT-29', title: 'CI/CD pipeline', assignee: 'Nina', status: 'done', statusLabel: 'Done', points: 8 },
  ] satisfies BacklogRow[],
}
export const backlogItems: BacklogRow[] = [
  { key: 'FT-44', title: 'Notification settings', assignee: 'Unassigned', status: 'todo', statusLabel: 'To Do', points: 3 },
  { key: 'FT-45', title: 'Export timesheet to CSV', assignee: 'Unassigned', status: 'todo', statusLabel: 'To Do', points: 5 },
]

export interface TimesheetRow {
  task: string
  member: string
  date: string
  progress: number
  hours: number
}
export const timesheetRows: TimesheetRow[] = [
  { task: 'Sprint report page', member: 'Jamal', date: 'Nov 24', progress: 70, hours: 5.5 },
  { task: 'Mobile wireframes', member: 'Kamran', date: 'Nov 24', progress: 45, hours: 3 },
  { task: 'Fix auth redirect', member: 'Priya', date: 'Nov 23', progress: 90, hours: 2.5 },
  { task: 'CI/CD pipeline', member: 'Nina', date: 'Nov 21', progress: 100, hours: 8 },
]

// ── How it works ─────────────────────────────────────────────────────────────
export const steps = [
  { title: 'Create your workspace', text: 'Sign up free and set up your account in seconds. No credit card needed.' },
  { title: 'Create a project & choose a board', text: 'Start a project and pick Kanban or Scrum, then shape the workflow to fit your team.' },
  { title: 'Invite your team', text: 'Send invites by email, assign roles and get everyone working together instantly.' },
  { title: 'Create tasks & ship faster', text: 'Add tasks, assign them, set priorities and due dates, then track progress as work gets done.' },
]

// ── Pricing ──────────────────────────────────────────────────────────────────
export interface PlanFeature {
  text: string
  off?: boolean
}
export interface Plan {
  name: string
  price: string | null // null = "Let's talk"
  description: string
  features: PlanFeature[]
  cta: string
  ctaTo: string // route or #hash
  popular?: boolean
}
const base: PlanFeature[] = [
  { text: 'Unlimited projects, boards & members' },
  { text: 'Kanban & Scrum boards' },
  { text: 'Custom workflows' },
]
export const plans: Plan[] = [
  { name: 'Personal', price: '0', description: 'For freelancers and solo builders', features: [...base, { text: '5 GB storage' }, { text: 'Priority support', off: true }], cta: 'Get started free', ctaTo: '/auth/signup' },
  { name: 'Starter', price: '12', description: 'For small teams picking up pace', features: [...base, { text: '50 GB storage' }, { text: 'Priority support', off: true }], cta: 'Start with Starter', ctaTo: '/auth/signup' },
  { name: 'Professional', price: '29', description: 'For growing teams that need more power', features: [...base, { text: '500 GB storage' }, { text: '24/7 priority support' }], cta: 'Go Professional', ctaTo: '/auth/signup', popular: true },
  { name: 'Custom', price: null, description: 'For enterprises with specific needs and scale', features: [...base, { text: 'Unlimited storage' }, { text: 'Dedicated account manager' }], cta: 'Contact sales', ctaTo: '#contact' },
]

// ── Testimonials ─────────────────────────────────────────────────────────────
export const testimonials = [
  { quote: 'Flowtick replaced three different tools for us. Our team went from chaotic email threads to clean, focused sprints in under a week.', name: 'Aman Ullah Aman', role: 'Engineering Manager, Tech4Tech', initials: 'AU', color: undefined as string | undefined },
  { quote: 'The custom workflow feature is a game changer. We built a flow that matches our exact process, with no workarounds and no hacks.', name: 'Nauman Khan', role: 'Product Lead, Mind-Change Startup', initials: 'NK', color: '#7c3aed' },
  { quote: 'The free plan alone is better than most paid tools. We started there and upgraded because we wanted to, not because we were forced.', name: 'Ali Raza', role: 'Founder, Fintech Startup', initials: 'AR', color: '#ea580c' },
]

// ── FAQ ──────────────────────────────────────────────────────────────────────
export const faqs = [
  { q: 'Is Flowtick really free to start?', a: 'Yes. The Personal plan is free and includes unlimited projects, boards and members. No credit card is required to sign up.' },
  { q: 'What’s the difference between Kanban and Scrum boards?', a: 'Kanban boards are built for continuous flow. Scrum boards add backlog and sprint planning for iteration-based delivery. You can create both in the same project.' },
  { q: 'How many people can I invite?', a: 'As many as you like. Every plan includes unlimited members, and you control what each person can do with roles and permissions.' },
  { q: 'What do I pay for on the paid plans?', a: 'Paid plans add more storage and priority support. The core features stay the same on every plan.' },
  { q: 'Can I track time on tasks?', a: 'Yes. Log work against tasks and review hours by person and date range in the Timesheet view.' },
]

// ── Footer ───────────────────────────────────────────────────────────────────
export interface FooterLink {
  label: string
  href: string
  external?: boolean
}
export const footerColumns: { heading: string; links: FooterLink[] }[] = [
  { heading: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Product tour', href: '#product' }, { label: 'Pricing', href: '#pricing' }, { label: 'Changelog', href: '#' }, { label: 'Roadmap', href: '#' }] },
  { heading: 'Company', links: [{ label: 'Our story', href: '#story' }, { label: 'Blog', href: '#' }, { label: 'Careers', href: '#' }, { label: 'Contact', href: '#contact' }, { label: 'BK-InfoTech', href: 'https://bkinfotech.net', external: true }] },
  { heading: 'Resources', links: [{ label: 'Documentation', href: '#' }, { label: 'API reference', href: '#' }, { label: 'FAQ', href: '#faq' }, { label: 'Status', href: '#' }] },
  { heading: 'Legal', links: [{ label: 'Privacy policy', href: '#' }, { label: 'Terms of service', href: '#' }, { label: 'Cookie policy', href: '#' }, { label: 'Security', href: '#' }] },
]

export const BK_INFOTECH_URL = 'https://bkinfotech.net'
