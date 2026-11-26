export type TimesheetRange = 'today' | 'week' | 'lastWeek' | 'month'

export const rangeTabs: ReadonlyArray<{ id: TimesheetRange; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'lastWeek', label: 'Last week' },
  { id: 'month', label: 'This month' },
]

export interface ResolvedRange {
  from: string
  to: string
  /** "Mon 23 – Fri 27 Nov", shown next to the tabs so nobody has to guess what "This week" means. */
  label: string
  /** True when part of the range falls before the first day of the data (last month). */
  partial: boolean
}

const pad = (v: number) => String(v).padStart(2, '0')
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromIso = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const short = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric' })
const withMonth = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

/** Monday of the week that contains the date (weeks run Monday to Friday here). */
function mondayOf(d: Date): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7))
  return copy
}

/** Works out the dates for a range. The backend only sends the current month, so `partial` flags ranges that start earlier. */
export function resolveRange(range: TimesheetRange, todayIso: string): ResolvedRange {
  const today = fromIso(todayIso)
  const monthStart = toIso(new Date(today.getFullYear(), today.getMonth(), 1))

  if (range === 'today') return { from: todayIso, to: todayIso, label: withMonth.format(today), partial: false }

  if (range === 'month') {
    const label = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(today)
    return { from: monthStart, to: todayIso, label, partial: false }
  }

  const monday = mondayOf(today)
  if (range === 'lastWeek') monday.setDate(monday.getDate() - 7)
  const friday = new Date(monday)
  friday.setDate(friday.getDate() + 4)
  const from = toIso(monday)
  const to = range === 'week' ? todayIso : toIso(friday)
  const endLabel = range === 'week' && todayIso < toIso(friday) ? today : friday
  const label = `${short.format(monday)} – ${withMonth.format(endLabel)}`
  return { from, to, label, partial: from < monthStart }
}
