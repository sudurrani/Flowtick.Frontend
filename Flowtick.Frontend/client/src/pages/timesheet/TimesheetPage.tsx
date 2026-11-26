import { Fragment, useMemo, useState } from 'react'
import { AppToast } from '../../components/ui/AppToast'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { FilterDropdown } from '../../components/ui/FilterDropdown'
import { SegTabs } from '../../components/ui/SegTabs'
import { cx } from '../../lib/format'
import { sampleTimesheet, timesheetPeople, todayIso, WORKDAY_MINUTES, type TimesheetRow } from './timesheetData'
import { rangeTabs, resolveRange, type TimesheetRange } from './timesheetRange'
import './timesheet.css'

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/

/** "18:00" -> "18:00:00"; null when the text is not a valid 24-hour time. */
function normalizeTime(text: string): string | null {
  const m = TIME_PATTERN.exec(text.trim())
  return m ? `${m[1]}:${m[2]}:${m[3] ?? '00'}` : null
}

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** 492 -> "8:12". */
function formatDuration(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return dateFormat.format(new Date(y, m - 1, d))
}

interface Figures {
  /** Minutes worked, short and extra (0 when not a worked day), used for the totals row. */
  minutes: number
  shortMinutes: number
  extraMinutes: number
  hours: string
  shortHr: string
  extraHr: string
  kind: 'worked' | 'absent' | 'off' | 'open'
}

// TODO (Step 4): the server calculates these; this keeps the sample live while Time-Out is edited.
function figuresFor(row: TimesheetRow, timeOut: string): Figures {
  const none = { minutes: 0, shortMinutes: 0, extraMinutes: 0, shortHr: '', extraHr: '' }
  if (row.state === 'absent') return { ...none, hours: 'Absent', kind: 'absent' }
  if (row.state === 'off') return { ...none, hours: 'Off', kind: 'off' }
  if (timeOut === '' || !TIME_PATTERN.test(timeOut)) return { ...none, hours: '', kind: 'open' }
  const worked = Math.max(0, toMinutes(timeOut) - toMinutes(row.timeIn))
  const diff = worked - WORKDAY_MINUTES
  return {
    minutes: worked,
    shortMinutes: Math.max(0, -diff),
    extraMinutes: Math.max(0, diff),
    hours: formatDuration(worked),
    shortHr: diff < 0 ? formatDuration(-diff) : '',
    extraHr: diff > 0 ? formatDuration(diff) : '',
    kind: 'worked',
  }
}

// Replaces Timesheet/List. Design only: rows are sample data and Save keeps the edits in memory.
export default function TimesheetPage() {
  const [saved, setSaved] = useState<Record<number, string>>(() => Object.fromEntries(sampleTimesheet.map((r) => [r.id, r.timeOut])))
  const [drafts, setDrafts] = useState<Record<number, string>>({})
  const [people, setPeople] = useState<number[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const [range, setRange] = useState<TimesheetRange>('today')
  const today = todayIso()
  const resolved = useMemo(() => resolveRange(range, today), [range, today])

  const showFilter = timesheetPeople.length > 1
  // Newest day first; people keep their order inside a day. Days after today have no data, so they are left out.
  const rows = useMemo(
    () =>
      sampleTimesheet
        .filter((r) => r.date >= resolved.from && r.date <= resolved.to && (people.length === 0 || people.includes(r.userId)))
        .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1)),
    [people, resolved],
  )
  const grouped = range !== 'today'

  const valueOf = (row: TimesheetRow) => drafts[row.id] ?? saved[row.id]
  const changedIds = Object.keys(drafts)
    .map(Number)
    .filter((id) => drafts[id] !== saved[id])
  const invalidIds = changedIds.filter((id) => drafts[id] !== '' && normalizeTime(drafts[id]) === null)
  const canSave = changedIds.length > 0 && invalidIds.length === 0

  // Footer totals only make sense for one person.
  const totals = useMemo(() => {
    if (people.length !== 1) return null
    return rows.reduce(
      (t, r) => {
        const f = figuresFor(r, drafts[r.id] ?? saved[r.id])
        return { minutes: t.minutes + f.minutes, short: t.short + f.shortMinutes, extra: t.extra + f.extraMinutes }
      },
      { minutes: 0, short: 0, extra: 0 },
    )
  }, [people, rows, drafts, saved])

  function edit(id: number, value: string) {
    setDrafts((d) => ({ ...d, [id]: value }))
  }

  function tidy(id: number) {
    const value = drafts[id]
    if (value === undefined) return
    const normal = normalizeTime(value)
    if (normal) edit(id, normal)
  }

  function save() {
    const next = { ...saved }
    for (const id of changedIds) next[id] = normalizeTime(drafts[id]) ?? ''
    setSaved(next)
    setDrafts({})
    setToast(`Timesheet saved (${changedIds.length} ${changedIds.length === 1 ? 'change' : 'changes'})`)
  }

  return (
    <div className="ts">
      <div className="ts-bar">
        <div className="ts-bar__title">
          <h1 className="ts-bar__heading">Timesheet</h1>
          <SegTabs tabs={rangeTabs} value={range} onChange={setRange} label="Time range" idPrefix="ts" />
          <span className="ts-bar__scope">{resolved.label}</span>
        </div>
        <div className="ts-bar__actions">
          {showFilter && (
            <FilterDropdown
              label="People"
              icon="bi-people"
              searchable
              options={timesheetPeople.map((p) => ({ id: p.id, label: p.name, person: { name: p.name, color: p.color } }))}
              selected={people}
              onChange={setPeople}
            />
          )}
          {changedIds.length > 0 && (
            <button type="button" className="ts-bar__discard" onClick={() => setDrafts({})}>
              Discard
            </button>
          )}
          <button type="button" className="btn btn-primary btn-sm ts-bar__save" disabled={!canSave} onClick={save}>
            <i className="bi bi-floppy" aria-hidden="true" />
            Save{changedIds.length > 0 && <span className="ts-bar__badge">{changedIds.length}</span>}
          </button>
        </div>
      </div>

      <Card id="ts-table" title="Daily attendance" actions={<span className="ts-hint"><i className="bi bi-clock" aria-hidden="true" /> Time-Out uses 24-hour time, e.g. 6:00 PM is 18:00</span>}>
        {resolved.partial && (
          <p className="ts-note">
            <i className="bi bi-info-circle" aria-hidden="true" /> Earlier days of this week belong to last month and are not included.
          </p>
        )}
        <div className="ts-wrap" role="tabpanel" id="ts-panel" aria-labelledby={`ts-tab-${range}`}>
          <table className="ui-table ts-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Date</th>
                <th>Time-In</th>
                <th>Time-Out</th>
                <th className="ts-num">Hours</th>
                <th className="ts-num">Short-HR</th>
                <th className="ts-num">Extra-HR</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const value = valueOf(row)
                const invalid = value !== '' && !TIME_PATTERN.test(value)
                const changed = drafts[row.id] !== undefined && drafts[row.id] !== saved[row.id]
                const f = figuresFor(row, value)
                const editable = row.state === 'present'
                const firstOfDay = grouped && (index === 0 || rows[index - 1].date !== row.date)
                return (
                  <Fragment key={row.id}>
                    {firstOfDay && <DayHeader date={row.date} today={today} rows={rows.filter((r) => r.date === row.date)} />}
                  <tr className={cx(changed && 'is-changed')}>
                    <td>
                      <span className="ts-person">
                        <Avatar name={row.name} color={row.color} size={20} />
                        {row.name}
                      </span>
                    </td>
                    <td className="ts-date">
                      {formatDate(row.date)}
                      {row.date === today && <span className="ts-today">Today</span>}
                    </td>
                    <td className="ts-mono">{row.timeIn || <span className="ts-dash">–</span>}</td>
                    <td>
                      {editable ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          className={cx('ts-input', invalid && 'is-invalid')}
                          value={value}
                          placeholder="hh:mm:ss"
                          maxLength={8}
                          autoComplete="off"
                          aria-label={`Time-Out for ${row.name} on ${formatDate(row.date)}`}
                          aria-invalid={invalid}
                          onChange={(e) => edit(row.id, e.target.value)}
                          onBlur={() => tidy(row.id)}
                        />
                      ) : (
                        <span className="ts-dash">–</span>
                      )}
                    </td>
                    <td className={cx('ts-num', 'ts-hours', f.kind === 'absent' && 'is-absent', f.kind === 'off' && 'is-off')}>
                      {f.hours || <span className="ts-dash">{f.kind === 'open' && row.timeIn ? 'In progress' : '–'}</span>}
                    </td>
                    <td className="ts-num ts-short">{f.shortHr || <span className="ts-dash">–</span>}</td>
                    <td className="ts-num ts-extra">{f.extraHr || <span className="ts-dash">–</span>}</td>
                  </tr>
                  </Fragment>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="ts-empty">No timesheet entries for this period.</td>
                </tr>
              )}
            </tbody>
            {totals && rows.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={4}>Total for {timesheetPeople.find((p) => p.id === people[0])?.name}</td>
                  <td className="ts-num">{formatDuration(totals.minutes)}</td>
                  <td className="ts-num ts-short">{totals.short ? formatDuration(totals.short) : '–'}</td>
                  <td className="ts-num ts-extra">{totals.extra ? formatDuration(totals.extra) : '–'}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        {invalidIds.length > 0 && (
          <p className="ts-error" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" /> {invalidIds.length === 1 ? 'One Time-Out is' : `${invalidIds.length} Time-Outs are`} not a valid 24-hour time (hh:mm or hh:mm:ss).
          </p>
        )}
      </Card>

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}

// A thin date row above each day when more than one day is shown.
function DayHeader({ date, today, rows }: { date: string; today: string; rows: TimesheetRow[] }) {
  const present = rows.filter((r) => r.state === 'present' && r.timeIn).length
  const absent = rows.filter((r) => r.state === 'absent').length
  const off = rows.filter((r) => r.state === 'off').length
  return (
    <tr className="ts-day">
      <th colSpan={7} scope="colgroup">
        <span className="ts-day__date">{formatDate(date)}</span>
        {date === today && <span className="ts-today">Today</span>}
        <span className="ts-day__count">
          {present} present{absent > 0 && ` · ${absent} absent`}{off > 0 && ` · ${off} off`}
        </span>
      </th>
    </tr>
  )
}
