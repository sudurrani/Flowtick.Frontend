import { Fragment, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useProjectData } from '../../components/shell/projectDataContext'
import { useShell } from '../../components/shell/shellContext'
import { AppToast } from '../../components/ui/AppToast'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { FilterDropdown } from '../../components/ui/FilterDropdown'
import { ProjectKey } from '../../components/ui/ProjectKey'
import { SearchSelect } from '../../components/ui/SearchSelect'
import { SegTabs } from '../../components/ui/SegTabs'
import { cx } from '../../lib/format'
import { getMockMembers } from '../../lib/mockShell'
import { daysFromTo, formatHours, formatShortDate, isOverdue, relativeDays, todayIso } from '../../lib/taskDates'
import { paths } from '../../routes/paths'
import { TaskPanel } from '../board/TaskPanel'
import { boardStatuses, DONE_STATUS_ID, priorities, priorityColors, taskTypes } from '../board/boardData'
import { groupEntries, inScope, REVIEW_STATUS_ID, scopeTabs, toEntry, type Entry, type Focus, type Scope } from './myTasksUtils'
import { emptyMyTasksFilters, useMyTasksFilters, type GroupBy } from './useMyTasksFilters'
import '../backlog/backlog.css'
import '../board/board.css'
import './mytasks.css'

const groupOptions: ReadonlyArray<{ value: GroupBy; label: string; icon: string }> = [
  { value: 'project', label: 'Project', icon: 'bi-folder2' },
  { value: 'status', label: 'Status', icon: 'bi-circle-half' },
  { value: 'priority', label: 'Priority', icon: 'bi-flag' },
  { value: 'due', label: 'Due date', icon: 'bi-calendar-event' },
]

const COLUMNS = 6

// New page (the legacy app had none): everything that needs the signed-in user, across all projects.
// Design only: it reads the shared sample store, so status changes show on the Board and Backlog too.
// TODO (Step 4): load the user's tasks from the API (the `tasks` list filtered by assignee, reporter and
// reviewer, or a new endpoint) and derive the summary figures (and the user menu counts) from the same data.
export default function MyTasksPage() {
  const { user, projects } = useShell()
  const { tasks, sprintsOf, updateTask } = useProjectData()
  const [params, setParams] = useSearchParams()
  const openKey = params.get('task')
  const { filters, update, activeCount } = useMyTasksFilters()
  const [scope, setScope] = useState<Scope>('assigned')
  const [focus, setFocus] = useState<Focus>(null)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [today] = useState(todayIso)

  /* ---- data ---- */
  const entries = useMemo(
    () => tasks.map((t) => toEntry(t, projects, sprintsOf)).filter((e): e is Entry => e !== null),
    [tasks, projects, sprintsOf],
  )
  const isOpenTask = (e: Entry) => e.task.statusId !== DONE_STATUS_ID

  // Summary tiles always describe my own open work, whichever tab is showing.
  const mine = entries.filter((e) => e.task.assigneeId === user.id && isOpenTask(e))
  const overdue = mine.filter((e) => isOverdue(e.due, e.task.statusId, today))
  const dueSoon = mine.filter((e) => e.due && !isOverdue(e.due, e.task.statusId, today) && daysFromTo(today, e.due.date) <= 7)
  const inReview = mine.filter((e) => e.task.statusId === REVIEW_STATUS_ID)
  const spent = mine.reduce((sum, e) => sum + (e.task.spentHours ?? 0), 0)
  const estimated = mine.reduce((sum, e) => sum + (e.task.estimateHours ?? 0), 0)

  const q = query.trim().toLowerCase()
  const showDone = filters.showDone
  const inTab = (e: Entry, s: Scope) => inScope(e.task, s, user.id) && (showDone || isOpenTask(e))
  const tabCounts = Object.fromEntries(scopeTabs.map((t) => [t.id, entries.filter((e) => inTab(e, t.id)).length])) as Record<Scope, number>

  const matches = (e: Entry) => {
    const t = e.task
    return (
      (filters.projects.length === 0 || filters.projects.includes(e.project.id)) &&
      (filters.types.length === 0 || filters.types.includes(t.typeId)) &&
      (filters.priorities.length === 0 || filters.priorities.includes(t.priority)) &&
      (filters.statuses.length === 0 || filters.statuses.includes(t.statusId)) &&
      (q === '' || t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q)) &&
      (focus === null ||
        (focus === 'review' && t.statusId === REVIEW_STATUS_ID) ||
        (focus === 'overdue' && isOverdue(e.due, t.statusId, today)) ||
        (focus === 'week' && e.due !== null && !isOverdue(e.due, t.statusId, today) && daysFromTo(today, e.due.date) <= 7))
    )
  }

  // A few dozen rows at most, so this is worked out on every render instead of being cached.
  const shown = entries.filter((e) => inTab(e, scope) && matches(e))
  const groups = groupEntries(shown, filters.groupBy, projects, today)

  const hasFilter = activeCount > 0 || q !== '' || focus !== null
  const openEntry = openKey ? entries.find((e) => e.task.key === openKey) : undefined
  const members = useMemo(
    () => (openEntry ? getMockMembers(openEntry.project.id).map((m) => ({ id: m.id, name: m.name, colorCode: m.colorCode })) : []),
    [openEntry],
  )

  /* ---- changes ---- */
  function setTaskParam(key: string | null) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      if (key) next.set('task', key)
      else next.delete('task')
      return next
    })
  }

  function pickTile(next: Focus) {
    setScope('assigned') // the tiles describe my assigned work, so show that list
    setFocus((cur) => (cur === next ? null : next))
  }

  function clearAll() {
    update({ ...emptyMyTasksFilters, groupBy: filters.groupBy, showDone: filters.showDone })
    setQuery('')
    setFocus(null)
  }

  function changeStatus(entry: Entry, statusId: number) {
    updateTask(entry.task.key, { statusId })
    setToast(`${entry.task.key} moved to ${boardStatuses.find((s) => s.id === statusId)?.name}`)
  }

  const showAssignee = scope !== 'assigned'
  const groupLabel = groupOptions.find((g) => g.value === filters.groupBy)?.label ?? ''

  return (
    <div className="mt">
      <div className="mt-bar">
        <div className="mt-bar__title">
          <h1 className="mt-bar__heading">My tasks</h1>
          <span className="mt-bar__scope">{mine.length} open assigned to you</span>
        </div>
      </div>

      <ul className="mt-tiles" aria-label="Your work at a glance">
        <Tile label="Open" value={mine.length} note="assigned to you" active={focus === null && scope === 'assigned'} onClick={() => { setScope('assigned'); setFocus(null) }} />
        <Tile label="In review" value={inReview.length} note="waiting on a reviewer" active={focus === 'review'} onClick={() => pickTile('review')} />
        <Tile label="Overdue" value={overdue.length} note="past their date" alert={overdue.length > 0} active={focus === 'overdue'} onClick={() => pickTile('overdue')} />
        <Tile label="Due soon" value={dueSoon.length} note="in the next 7 days" active={focus === 'week'} onClick={() => pickTile('week')} />
        <li className="mt-tile mt-tile--static">
          <span className="mt-tile__label">Hours</span>
          <span className="mt-tile__value">
            {formatHours(spent)}
            <small> / {formatHours(estimated)}</small>
          </span>
          <span className="mt-tile__note">spent of estimated</span>
        </li>
      </ul>

      <div className="mt-controls">
        <SegTabs
          tabs={scopeTabs.map((t) => ({ id: t.id, label: `${t.label} ${tabCounts[t.id]}` }))}
          value={scope}
          onChange={(s) => { setScope(s); setFocus(null) }}
          label="Which tasks"
          idPrefix="mt"
        />
        <label className="mt-showdone">
          <input type="checkbox" checked={showDone} onChange={(e) => update({ ...filters, showDone: e.target.checked })} /> Show completed
        </label>
      </div>

      <div className="bd-toolbar mt-toolbar" role="toolbar" aria-label="My tasks filters">
        <div className="bd-toolbar__left">
          <div className="mt-search">
            <i className="bi bi-search" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search my tasks…" aria-label="Search my tasks" autoComplete="off" />
          </div>
          <FilterDropdown label="Project" icon="bi-folder2" options={projects.map((p) => ({ id: p.id, label: p.name }))} selected={filters.projects} onChange={(projectsSel) => update({ ...filters, projects: projectsSel })} />
          <FilterDropdown label="Type" icon="bi-diagram-2" options={taskTypes.filter((t) => t.name !== 'Sub-task').map((t) => ({ id: t.id, label: t.name, icon: t.icon, iconColor: t.color }))} selected={filters.types} onChange={(types) => update({ ...filters, types })} />
          <FilterDropdown label="Priority" icon="bi-flag" options={priorities.map((p) => ({ id: p, label: p, icon: 'bi-flag-fill', iconColor: priorityColors[p] }))} selected={filters.priorities} onChange={(prios) => update({ ...filters, priorities: prios })} />
          <FilterDropdown label="Status" icon="bi-circle-half" options={boardStatuses.map((s) => ({ id: s.id, label: s.name }))} selected={filters.statuses} onChange={(statuses) => update({ ...filters, statuses })} />
          {hasFilter && (
            <button type="button" className="bd-toolbar__clear" onClick={clearAll}>
              Clear
            </button>
          )}
        </div>
        <div className="mt-group">
          <span className="mt-group__label" id="mt-group-label">Group by</span>
          <SearchSelect
            className="mt-group__select"
            options={groupOptions.map((g) => ({ value: g.value, label: g.label, icon: g.icon }))}
            value={filters.groupBy}
            onChange={(v) => update({ ...filters, groupBy: v as GroupBy })}
            placeholder="Group by"
            label={`Group by: ${groupLabel}. Change grouping`}
            searchable={false}
            menuMinWidth={150}
          />
        </div>
      </div>

      <Card id="mt-list" title={scopeTabs.find((t) => t.id === scope)?.label ?? ''} actions={<span className="mt-count">{shown.length} {shown.length === 1 ? 'task' : 'tasks'}</span>}>
        <div className="mt-wrap" role="tabpanel" id="mt-panel" aria-labelledby={`mt-tab-${scope}`}>
          {shown.length === 0 ? (
            <div className="mt-empty">
              <i className="bi bi-check2-circle" aria-hidden="true" />
              <p>{hasFilter ? 'No tasks match your filters.' : scope === 'assigned' ? 'Nothing assigned to you. Enjoy the quiet.' : 'Nothing here right now.'}</p>
              {hasFilter ? (
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={clearAll}>
                  Clear filters
                </button>
              ) : (
                <Link to={paths.dashboard} className="btn btn-outline-secondary btn-sm">
                  Back to the dashboard
                </Link>
              )}
            </div>
          ) : (
            <table className="ui-table mt-table">
              <caption className="visually-hidden">Tasks grouped by {groupLabel.toLowerCase()}</caption>
              <thead>
                <tr>
                  <th scope="col">Task</th>
                  {filters.groupBy !== 'project' && <th scope="col">Project</th>}
                  {filters.groupBy === 'project' && <th scope="col">Sprint</th>}
                  <th scope="col">Priority</th>
                  <th scope="col">Due</th>
                  <th scope="col" className="mt-num">Spent / Est.</th>
                  <th scope="col">{showAssignee ? 'Assignee · Status' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {groups.map((g) => (
                  <Fragment key={g.id}>
                    <tr className="mt-grouprow">
                      <th colSpan={COLUMNS} scope="colgroup">
                        {g.dot && <span className="bd-dot" style={{ background: g.dot }} aria-hidden="true" />}
                        <span className={cx('mt-grouprow__label', g.tone === 'alert' && 'is-alert')}>{g.label}</span>
                        <span className="mt-grouprow__count">{g.entries.length}</span>
                      </th>
                    </tr>
                    {g.entries.map((e) => (
                      <Row
                        key={e.task.key}
                        entry={e}
                        today={today}
                        showProject={filters.groupBy !== 'project'}
                        showAssignee={showAssignee}
                        onOpen={() => setTaskParam(e.task.key)}
                        onStatus={(id) => changeStatus(e, id)}
                      />
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {openEntry && (
        <TaskPanel
          key={openEntry.task.key}
          task={openEntry.task}
          members={members}
          statuses={boardStatuses}
          sprint={openEntry.sprint}
          currentUserId={user.id}
          locked={openEntry.sprint?.status === 'Completed'}
          onUpdate={updateTask}
          onClose={() => setTaskParam(null)}
          onCopied={() => setToast('Link copied')}
        />
      )}

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}

function Tile({ label, value, note, alert, active, onClick }: { label: string; value: number; note: string; alert?: boolean; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button type="button" className={cx('mt-tile', active && 'is-active', alert && 'is-alert')} aria-pressed={active} onClick={onClick}>
        <span className="mt-tile__label">{label}</span>
        <span className="mt-tile__value">{value}</span>
        <span className="mt-tile__note">{note}</span>
      </button>
    </li>
  )
}

interface RowProps {
  entry: Entry
  today: string
  showProject: boolean
  showAssignee: boolean
  onOpen: () => void
  onStatus: (statusId: number) => void
}

function Row({ entry, today, showProject, showAssignee, onOpen, onStatus }: RowProps) {
  const { task, project, sprint, due } = entry
  const { user } = useShell()
  const type = taskTypes.find((t) => t.id === task.typeId) ?? taskTypes[0]
  const late = isOverdue(due, task.statusId, today)
  const locked = sprint?.status === 'Completed'
  const estimate = task.estimateHours ?? null
  const spentHours = task.spentHours ?? 0
  const over = estimate !== null && spentHours > estimate
  const assignee = getMockMembers(project.id).find((m) => m.id === task.assigneeId)

  return (
    <tr className="mt-row" onClick={onOpen}>
      <td>
        <div className="mt-title">
          <span className="bd-card__type" title={type.name}>
            <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" />
            <span className="visually-hidden">{type.name}</span>
          </span>
          <span className="bd-card__key">{task.key}</span>
          <button type="button" className="bl-open" onClick={(ev) => { ev.stopPropagation(); onOpen() }}>
            {task.title}
          </button>
        </div>
      </td>
      <td>{showProject ? <ProjectKey projectKey={project.key} /> : <span className={cx('mt-sprint', !sprint && 'is-none')}>{sprint ? sprint.name : 'No sprint'}</span>}</td>
      <td>
        <span className="bl-prio" style={{ color: priorityColors[task.priority] }}>
          <i className="bi bi-flag-fill" aria-hidden="true" />
          {task.priority}
        </span>
      </td>
      <td className="mt-due">
        {due ? (
          <span className={cx(late && 'is-late')} title={due.fromSprint ? `Sprint end (${sprint?.name})` : 'Due date'}>
            {formatShortDate(due.date)}
            <small>{task.statusId === DONE_STATUS_ID ? '' : relativeDays(due.date, today)}{due.fromSprint ? ' · sprint' : ''}</small>
          </span>
        ) : (
          <span className="mt-none">–</span>
        )}
      </td>
      <td className={cx('mt-num', over && 'is-over')}>
        {estimate !== null || spentHours > 0 ? (
          <span title={over ? 'Over the estimate' : undefined}>
            {formatHours(spentHours)} / {estimate !== null ? formatHours(estimate) : '–'}
          </span>
        ) : (
          <span className="mt-none">–</span>
        )}
      </td>
      <td onClick={(ev) => ev.stopPropagation()}>
        <div className="mt-statuscell">
          {showAssignee &&
            (assignee ? (
              <Avatar name={assignee.name} color={assignee.colorCode} size={20} title={task.assigneeId === user.id ? 'You' : assignee.name} />
            ) : (
              <span className="bd-unassigned" title="Unassigned">
                <i className="bi bi-person" aria-hidden="true" />
              </span>
            ))}
          <SearchSelect
            className="mt-status"
            options={boardStatuses.map((s) => ({ value: String(s.id), label: s.name, dot: s.color }))}
            value={String(task.statusId)}
            onChange={(v) => onStatus(Number(v))}
            placeholder="Status"
            label={`Status of ${task.key}: ${boardStatuses.find((s) => s.id === task.statusId)?.name}. Change status`}
            searchable={false}
            menuMinWidth={160}
            disabled={locked}
          />
        </div>
      </td>
    </tr>
  )
}
