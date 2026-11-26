import { mockProjects } from '../../lib/mockShell'

// Sample data for the Timesheet design (Step 3f).
// TODO (Step 4): replace with GET ess/timesheets (returns every day of the current month; rows carry
// user, date, timeIn, timeOut as UTC date-times; the server works out hours, short and extra) and
// POST ess/timesheets to save (send only the edited rows; confirm the backend accepts a partial list).
// The legacy page converted Time-Out to UTC before saving; keep doing that.
// TODO (Step 4): remove this file.

export type DayState = 'present' | 'absent' | 'off'

export interface TimesheetRow {
  id: number
  userId: number
  name: string
  color: string
  /** ISO date, YYYY-MM-DD. */
  date: string
  state: DayState
  /** hh:mm:ss, 24-hour. Empty when the person has not clocked in. */
  timeIn: string
  /** hh:mm:ss, 24-hour. Empty while the person is still in; this is the only editable field. */
  timeOut: string
}

/** A working day is 8 hours; shorter is "short", longer is "extra". */
export const WORKDAY_MINUTES = 8 * 60

const pad = (v: number) => String(v).padStart(2, '0')
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const todayIso = (): string => toIso(new Date())

const people = (mockProjects[0].users ?? []).map((u) => ({ id: u.id, name: u.fullName, color: u.colorCode }))

// One pattern per person (cycled by day) so the sample shows on-time, short, extra, absent and
// day-off rows. Each entry: [timeIn, timeOut], or a day state.
const patterns: Array<Array<[string, string] | 'absent' | 'off'>> = [
  [['09:02:10', '17:31:05'], ['08:58:41', '17:31:05'], ['09:10:00', '18:05:12'], ['09:00:27', '17:02:40'], ['08:55:00', '17:58:00']],
  [['09:20:14', '17:20:00'], ['09:15:00', '17:00:00'], ['09:05:33', '19:12:44'], 'absent', ['09:01:00', '17:03:00']],
  [['08:45:00', '16:50:00'], ['08:50:19', '16:20:00'], ['09:30:00', '17:30:00'], ['08:40:02', '17:45:30'], 'off'],
  [['09:00:00', '17:00:00'], ['09:00:00', '17:00:00'], ['09:00:00', '17:15:00'], ['09:12:00', '17:12:00'], ['09:00:00', '17:00:00']],
  ['absent', ['10:05:00', '17:05:00'], ['09:40:00', '18:10:00'], ['09:30:00', '17:30:00'], ['09:30:00', '17:35:00']],
  [['09:08:00', '17:08:00'], ['09:08:00', '17:08:00'], 'off', ['09:25:00', '16:55:00'], ['09:00:00', '17:20:00']],
  [['08:58:00', '17:40:00'], ['08:58:00', '17:40:00'], ['09:35:00', '17:35:00'], ['09:00:00', '17:00:00'], ['08:50:00', '17:00:00']],
]

/** Every working day (Mon to Fri) of the current month, like the backend returns. Days after today have no times yet. */
function buildMonth(): TimesheetRow[] {
  const now = new Date()
  const today = toIso(now)
  const rows: TimesheetRow[] = []
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(now.getFullYear(), now.getMonth(), day)
    if (d.getDay() === 0 || d.getDay() === 6) continue
    const date = toIso(d)
    people.forEach((p, personIndex) => {
      const base = { id: day * 100 + p.id, userId: p.id, name: p.name, color: p.color, date }
      if (date > today) {
        rows.push({ ...base, state: 'present', timeIn: '', timeOut: '' })
        return
      }
      const entry = patterns[personIndex % patterns.length][(day + personIndex) % 5]
      if (entry === 'absent' || entry === 'off') {
        rows.push({ ...base, state: entry, timeIn: '', timeOut: '' })
        return
      }
      // Today: some people are still in, so Time-Out is empty and can be filled in.
      const stillIn = date === today && personIndex % 2 === 0
      rows.push({ ...base, state: 'present', timeIn: entry[0], timeOut: stillIn ? '' : entry[1] })
    })
  }
  return rows
}

export const sampleTimesheet: TimesheetRow[] = buildMonth()
export const timesheetPeople = people
