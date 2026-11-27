import { Fragment, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { saveTimesheets, type TimesheetRow } from '../../api/timesheets'
import { AppToast } from '../../components/ui/AppToast'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { FilterDropdown } from '../../components/ui/FilterDropdown'
import { SegTabs } from '../../components/ui/SegTabs'
import { ErrorPanel, LoadingPanel } from '../../components/ui/StatePanel'
import { useToast } from '../../components/ui/toastContext'
import { queryKeys, useTimesheets } from '../../hooks/queries'
import { parseApiError } from '../../lib/apiError'
import { cx } from '../../lib/format'
import { todayIso } from '../../lib/taskDates'
import { rangeTabs, resolveRange, type TimesheetRange } from './timesheetRange'
import './timesheet.css'

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/

/** "18:00" -> "18:00:00"; null when the text is not a valid 24-hour time. */
function normalizeTime(text: string): string | null {
  const m = TIME_PATTERN.exec(text.trim())
  return m ? `${m[1]}:${m[2]}:${m[3] ?? '00'}` : null
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** "08:12" (server) -> 492; 0 when it is not a duration. */
const durationMinutes = (text: string) => (/^\d{1,3}:\d{2}$/.test(text) ? toMinutes(text) : 0)

/** 492 -> "8:12". */
const formatDuration = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return dateFormat.format(new Date(y, m - 1, d))
}

interface Figures {
  kind: 'worked' | 'absent' | 'off' | 'open' | 'preview'
  /** Minutes worked, short and extra, for the totals row. */
  minutes: number
  shortMinutes: number
  extraMinutes: number
  hours: string
  shortHr: string
  extraHr: string
}

// The server works out Hours, Short and Extra. While a Time-Out is being edited, Hours is previewed from the two
// times; Short and Extra follow the server's own rule, which is not known here, so they show "on save".
function figuresFor(row: TimesheetRow, timeOut: string, edited: boolean): Figures {
  const none = { minutes: 0, shortMinutes: 0, extraMinutes: 0, shortHr: '', extraHr: '' }
  if (row.state === 'absent') return { ...none, hours: 'Absent', kind: 'absent' }
  if (row.state === 'off') return { ...none, hours: 'Off', kind: 'off' }
  if (edited) {
    const out = normalizeTime(timeOut)
    if (!out || !row.timeIn) return { ...none, hours: '', kind: 'open' }
    const worked = Math.max(0, toMinutes(out) - toMinutes(row.timeIn))
    return { ...none, minutes: worked, hours: formatDuration(worked), kind: 'preview' }
  }
  if (!row.timeOut) return { ...none, hours: '', kind: 'open' }
  return {
    kind: 'worked',
    minutes: durationMinutes(row.hours),
    shortMinutes: durationMinutes(row.shortHr),
    extraMinutes: durationMinutes(row.extraHr),
    hours: row.hours,
    shortHr: row.shortHr,
    extraHr: row.extraHr,
  }
}

// Replaces Timesheet/List. Rows come from GET ess/timesheets (this month, up to today); Time-Out is the only
// editable field; Save posts only the edited rows (POST ess/timesheets) and reloads, so the server's figures show.
export default function TimesheetPage() {
  const query = useTimesheets()
  const queryClient = useQueryClient()
  const appToast = useToast()
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [people, setPeople] = useState<number[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const [range, setRange] = useState<TimesheetRange>('today')
  const [saving, setSaving] = useState(false)
  const [today] = useState(todayIso)
  const resolved = useMemo(() => resolveRange(range, today), [range, today])

  const all = useMemo(() => query.data ?? [], [query.data])
  const everyone = useMemo(() => {
    const map = new Map<number, { id: number; name: string; color?: string }>()
    for (const r of all) if (!map.has(r.userId)) map.set(r.userId, { id: r.userId, name: r.name, color: r.color })
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [all])
  const showFilter = everyone.length > 1

  // Newest day first; people in name order inside a day.
  const rows = useMemo(
    () =>
      all
        .filter((r) => r.date >= resolved.from && r.date <= resolved.to && (people.length === 0 || people.includes(r.userId)))
        .sort((a, b) => (a.date === b.date ? a.name.localeCompare(b.name) : a.date < b.date ? 1 : -1)),
    [all, people, resolved],
  )
  const grouped = range !== 'today'

  const byKey = useMemo(() => new Map(all.map((r) => [r.key, r])), [all])
  const isEdited = (row: TimesheetRow) => drafts[row.key] !== undefined && (normalizeTime(drafts[row.key]) ?? drafts[row.key].trim()) !== row.timeOut
  const valueOf = (row: TimesheetRow) => drafts[row.key] ?? row.timeOut
  const changed = Object.keys(drafts)
    .map((k) => byKey.get(k))
    .filter((r): r is TimesheetRow => !!r && isEdited(r))
  const invalid = changed.filter((r) => drafts[r.key].trim() !== '' && normalizeTime(drafts[r.key]) === null)
  const canSave = changed.length > 0 && invalid.length === 0 && !saving

  // Footer totals only make sense for one person.
  const totals = useMemo(() => {
    if (people.length !== 1) return null
    return rows.reduce(
      (t, r) => {
        const edited = drafts[r.key] !== undefined && (normalizeTime(drafts[r.key]) ?? drafts[r.key].trim()) !== r.timeOut
        const f = figuresFor(r, drafts[r.key] ?? r.timeOut, edited)
        return { minutes: t.minutes + f.minutes, short: t.short + f.shortMinutes, extra: t.extra + f.extraMinutes, pending: t.pending || edited }
      },
      { minutes: 0, short: 0, extra: 0, pending: false },
    )
  }, [people, rows, drafts])

  function edit(key: string, value: string) {
    setDrafts((d) => ({ ...d, [key]: value }))
  }

  function tidy(key: string) {
    const value = drafts[key]
    if (value === undefined) return
    const normal = normalizeTime(value)
    if (normal) edit(key, normal)
  }

  async function save() {
    if (!canSave) return
    setSaving(true)
    try {
      await saveTimesheets(changed.map((row) => ({ row, timeOut: normalizeTime(drafts[row.key]) ?? '' })))
      setDrafts({})
      setToast(`Timesheet saved (${changed.length} ${changed.length === 1 ? 'change' : 'changes'})`)
      await queryClient.invalidateQueries({ queryKey: queryKeys.timesheets })
    } catch (err) {
      appToast.error(`The timesheet was not saved: ${parseApiError(err).message}`)
    } finally {
      setSaving(false)
    }
  }

  if (query.isPending && query.fetchStatus !== 'idle') return <LoadingPanel label="Loading timesheet…" />
  if (query.isError) return <ErrorPanel error={query.error} onRetry={() => void query.refetch()} />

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
              options={everyone.map((p) => ({ id: p.id, label: p.name, person: { name: p.name, color: p.color } }))}
              selected={people}
              onChange={setPeople}
            />
          )}
          {changed.length > 0 && (
            <button type="button" className="ts-bar__discard" disabled={saving} onClick={() => setDrafts({})}>
              Discard
            </button>
          )}
          <button type="button" className="btn btn-primary btn-sm ts-bar__save" disabled={!canSave} onClick={() => void save()}>
            <i className={saving ? 'spinner-border spinner-border-sm' : 'bi bi-floppy'} aria-hidden="true" />
            {saving ? 'Saving…' : 'Save'}
            {!saving && changed.length > 0 && <span className="ts-bar__badge">{changed.length}</span>}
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
                const edited = isEdited(row)
                const bad = value.trim() !== '' && normalizeTime(value) === null
                const f = figuresFor(row, value, edited)
                // Time-Out can be set once the person has clocked in.
                const editable = row.state === 'present' && !!row.timeIn
                const firstOfDay = grouped && (index === 0 || rows[index - 1].date !== row.date)
                return (
                  <Fragment key={row.key}>
                    {firstOfDay && <DayHeader date={row.date} today={today} rows={rows.filter((r) => r.date === row.date)} />}
                    <tr className={cx(edited && 'is-changed')}>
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
                            className={cx('ts-input', bad && 'is-invalid')}
                            value={value}
                            placeholder="hh:mm:ss"
                            maxLength={8}
                            autoComplete="off"
                            disabled={saving}
                            aria-label={`Time-Out for ${row.name} on ${formatDate(row.date)}`}
                            aria-invalid={bad}
                            onChange={(e) => edit(row.key, e.target.value)}
                            onBlur={() => tidy(row.key)}
                          />
                        ) : (
                          <span className="ts-dash">–</span>
                        )}
                      </td>
                      <td className={cx('ts-num', 'ts-hours', f.kind === 'absent' && 'is-absent', f.kind === 'off' && 'is-off')}>
                        {f.hours || <span className="ts-dash">{f.kind === 'open' && row.timeIn ? 'In progress' : '–'}</span>}
                      </td>
                      <td className="ts-num ts-short">{f.kind === 'preview' ? <span className="ts-dash">on save</span> : f.shortHr || <span className="ts-dash">–</span>}</td>
                      <td className="ts-num ts-extra">{f.kind === 'preview' ? <span className="ts-dash">on save</span> : f.extraHr || <span className="ts-dash">–</span>}</td>
                    </tr>
                  </Fragment>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="ts-empty">
                    No timesheet entries for this period.
                  </td>
                </tr>
              )}
            </tbody>
            {totals && rows.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={4}>
                    Total for {everyone.find((p) => p.id === people[0])?.name}
                    {totals.pending && <span className="ts-dash"> (edited rows count once saved)</span>}
                  </td>
                  <td className="ts-num">{formatDuration(totals.minutes)}</td>
                  <td className="ts-num ts-short">{totals.short ? formatDuration(totals.short) : '–'}</td>
                  <td className="ts-num ts-extra">{totals.extra ? formatDuration(totals.extra) : '–'}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        {invalid.length > 0 && (
          <p className="ts-error" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" /> {invalid.length === 1 ? 'One Time-Out is' : `${invalid.length} Time-Outs are`} not a valid 24-hour time (hh:mm or hh:mm:ss).
          </p>
        )}
      </Card>

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}

// A thin date row above each day when more than one day is shown.
function DayHeader({ date, today, rows }: { date: string; today: string; rows: TimesheetRow[] }) {
  const present = rows.filter((r) => r.state === 'present').length
  const absent = rows.filter((r) => r.state === 'absent').length
  const off = rows.filter((r) => r.state === 'off').length
  return (
    <tr className="ts-day">
      <th colSpan={7} scope="colgroup">
        <span className="ts-day__date">{formatDate(date)}</span>
        {date === today && <span className="ts-today">Today</span>}
        <span className="ts-day__count">
          {present} present{absent > 0 && ` · ${absent} absent`}
          {off > 0 && ` · ${off} off`}
        </span>
      </th>
    </tr>
  )
}
