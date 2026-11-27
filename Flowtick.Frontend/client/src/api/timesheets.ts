import { apiGet, apiPost } from './http'

// Attendance (legacy Views/Timesheet/List.cshtml). GET checked live 2026-11-27; the save follows the legacy page
// (not tested live: it changes data).
//
// GET ess/timesheets -> { data: [...] }: the current month up to today, one row per person per day (weekends
// included). The backend decides whose rows (the person, or their team). Days without an entry have id 0 and
// hours "Absent" or "Off". timeIn/timeOut are UTC date-times. hours/shortHr/extraHr are "HH:mm" strings worked out
// by the server; for a row with no Time-Out they are not meaningful (hours is the clock-in time), so the page
// shows "In progress" there.

export type DayState = 'present' | 'absent' | 'off'

export interface TimesheetRow {
  /** Gateway id; 0 when the day has no entry. */
  id: number
  /** Stable key for React and drafts (id is 0 on many rows). */
  key: string
  userId: number
  name: string
  color?: string
  /** ISO date, YYYY-MM-DD. */
  date: string
  state: DayState
  /** Local time, HH:mm:ss (24-hour). Empty when the person did not clock in. */
  timeIn: string
  /** Local time, HH:mm:ss. Empty while the person is still in. */
  timeOut: string
  /** Server figures ("08:12"), only for days with both times. */
  hours: string
  shortHr: string
  extraHr: string
}

interface RawRow {
  id: number
  date: string
  timeIn: string | null
  timeOut: string | null
  hours: string | null
  shortHr: string | null
  extraHr: string | null
  user?: { id?: number; name?: string | null; colorCode?: string | null } | null
}

const localTime = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour12: false }) : '')

function toRow(r: RawRow): TimesheetRow {
  const userId = r.user?.id ?? 0
  const date = (r.date ?? '').slice(0, 10)
  const marker = (r.hours ?? '').trim().toLowerCase()
  const state: DayState = r.timeIn ? 'present' : marker === 'off' ? 'off' : 'absent'
  const complete = !!r.timeIn && !!r.timeOut
  return {
    id: r.id ?? 0,
    key: `${userId}-${date}`,
    userId,
    name: (r.user?.name ?? '').trim() || 'Unknown',
    color: r.user?.colorCode || undefined,
    date,
    state,
    timeIn: localTime(r.timeIn),
    timeOut: localTime(r.timeOut),
    hours: complete ? (r.hours ?? '') : '',
    shortHr: complete ? (r.shortHr ?? '') : '',
    extraHr: complete ? (r.extraHr ?? '') : '',
  }
}

export async function getTimesheets(): Promise<TimesheetRow[]> {
  const rows = await apiGet<RawRow[]>('ess/timesheets')
  return (Array.isArray(rows) ? rows : []).map(toRow)
}

/** Local "HH:mm:ss" on a date -> the UTC time of day, as legacy sends Time-Out. */
function toUtcTime(date: string, time: string): string {
  return new Date(`${date}T${time}`).toISOString().split('T')[1].split('.')[0]
}

/**
 * POST ess/timesheets -> 201 with an array of rows. Only edited rows are sent (the legacy page also sent a partial
 * list whenever its people filter was on). Same shape as legacy: id as text, the server's figures echoed back,
 * Time-In as the local time it showed, Time-Out converted to UTC, empty values as null.
 */
export function saveTimesheets(rows: Array<{ row: TimesheetRow; timeOut: string }>) {
  const body = rows.map(({ row, timeOut }) => ({
    id: String(row.id),
    name: row.name,
    date: row.date,
    timeIn: row.timeIn || null,
    timeOut: timeOut ? toUtcTime(row.date, timeOut) : null,
    hours: row.hours || null,
    shortHr: row.shortHr || null,
    extraHr: row.extraHr || null,
    Action: '',
  }))
  return apiPost<unknown>('ess/timesheets', body)
}
