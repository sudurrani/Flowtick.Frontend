import { Fragment, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useProjectData, useProjectWork } from '../../components/shell/projectDataContext'
import { useShell } from '../../components/shell/shellContext'
import { AppToast } from '../../components/ui/AppToast'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { FilterDropdown } from '../../components/ui/FilterDropdown'
import { ProjectKey } from '../../components/ui/ProjectKey'
import { SearchSelect } from '../../components/ui/SearchSelect'
import { SegTabs } from '../../components/ui/SegTabs'
import { ErrorPanel, LoadingPanel } from '../../components/ui/StatePanel'
import { useMyTasks } from '../../hooks/queries'
import { useMemberOptions } from '../../hooks/useMemberOptions'
import { useSetTaskStatus } from '../../hooks/useSetTaskStatus'
import { cx } from '../../lib/format'
import { boardStatuses, DONE_STATUS_ID, IN_PROGRESS_STATUS_ID, priorities, priorityColors, REVIEW_STATUS_ID, taskTypes, TODO_STATUS_ID, TYPE_SUBTASK } from '../../lib/taskMeta'
import { paths } from '../../routes/paths'
import type { BoardTask } from '../../types/board'
import { TaskPanel } from '../board/TaskPanel'
import { groupEntries, inScope, scopeTabs, toEntry, type Entry, type Focus, type Scope } from './myTasksUtils'
import { emptyMyTasksFilters, useMyTasksFilters, type GroupBy } from './useMyTasksFilters'
import '../backlog/backlog.css'
import '../board/board.css'
import './mytasks.css'

const groupOptions: ReadonlyArray<{ value: GroupBy; label: string; icon: string }> = [
  { value: 'project', label: 'Project', icon: 'bi-folder2' },
  { value: 'status', label: 'Status', icon: 'bi-circle-half' },
  { value: 'priority', label: 'Priority', icon: 'bi-flag' },
]

const COLUMNS = 4

// New page (the legacy app had none): the signed-in person's work across all projects, from GET flowtick/tasks.
// The gateway has no due dates or hours, so the tiles count by status. Status changes save at once
// (useSetTaskStatus); a row opens the task side panel (?task=<task id>: ids are unique, keys are not).
export default function MyTasksPage() {
  const { user, projects } = useShell()
  const { tasks: stored, sprintsOf, updateTask } = useProjectData()
  const myTasks = useMyTasks()
  const setStatus = useSetTaskStatus()
  const [params, setParams] = useSearchParams()
  const openId = Number(params.get('task')) || 0
  const { filters, update, activeCount } = useMyTasksFilters()
  const [scope, setScope] = useState<Scope>('assigned')
  const [focus, setFocus] = useState<Focus>(null)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  /* ---- data ---- */
  const entries = useMemo(() => {
    const byId = new Map(stored.map((t) => [t.id, t]))
    return (myTasks.data ?? []).map((t) => toEntry(t, byId.get(t.id), projects, sprintsOf)).filter((e): e is Entry => e !== null)
  }, [myTasks.data, stored, projects, sprintsOf])
  const isOpenTask = (e: Entry) => e.task.statusId !== DONE_STATUS_ID

  // Summary tiles always describe my own assigned work, whichever tab is showing.
  const assigned = entries.filter((e) => e.task.assigneeId === user.id)
  const countOf = (statusId: number) => assigned.filter((e) => e.task.statusId === statusId).length
  const openCount = assigned.filter(isOpenTask).length

  const q = query.trim().toLowerCase()
  const showDone = filters.showDone || focus === DONE_STATUS_ID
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
      (focus === null || t.statusId === focus)
    )
  }

  const shown = entries.filter((e) => inTab(e, scope) && matches(e))
  const groups = groupEntries(shown, filters.groupBy, projects)

  const hasFilter = activeCount > 0 || q !== '' || focus !== null
  const openEntry = openId ? entries.find((e) => e.task.id === openId) : undefined
  // The side panel edits through the shared store, so the task's project is loaded when it opens.
  useProjectWork(openEntry?.project.id)
  const openTask = openEntry ? (stored.find((t) => t.id === openEntry.task.id) ?? openEntry.task) : undefined
  const members = useMemberOptions(openEntry?.project.id ?? 0)

  /* ---- changes ---- */
  function setTaskParam(id: number | null) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      if (id) next.set('task', String(id))
      else next.delete('task')
      return next
    })
  }

  function pickTile(statusId: number | null) {
    setScope('assigned') // the tiles describe my assigned work, so show that list
    setFocus((cur) => (cur === statusId ? null : statusId))
  }

  function clearAll() {
    update({ ...emptyMyTasksFilters, groupBy: filters.groupBy, showDone: filters.showDone })
    setQuery('')
    setFocus(null)
  }

  function changeStatus(task: BoardTask, statusId: number) {
    if (task.statusId === statusId) return
    setStatus({ id: task.id, code: task.key }, statusId)
    setToast(`${task.key} moved to ${boardStatuses.find((s) => s.id === statusId)?.name}`)
  }

  // Status goes through the list helper (it also works before the project is loaded); other fields through the store.
  function onPanelUpdate(taskId: number, patch: Partial<BoardTask>) {
    const { statusId, ...rest } = patch
    if (statusId !== undefined && openTask) changeStatus(openTask, statusId)
    if (Object.keys(rest).length > 0) updateTask(taskId, rest)
  }

  if (myTasks.isPending && myTasks.fetchStatus !== 'idle') return <LoadingPanel label="Loading your tasks…" />
  if (myTasks.isError) return <ErrorPanel error={myTasks.error} onRetry={() => void myTasks.refetch()} />

  const showAssignee = scope !== 'assigned'
  const groupLabel = groupOptions.find((g) => g.value === filters.groupBy)?.label ?? ''

  return (
    <div className="mt">
      <div className="mt-bar">
        <div className="mt-bar__title">
          <h1 className="mt-bar__heading">My tasks</h1>
          <span className="mt-bar__scope">{openCount} open assigned to you</span>
        </div>
      </div>

      <ul className="mt-tiles" aria-label="Your work at a glance">
        <Tile label="To Do" value={countOf(TODO_STATUS_ID)} note="not started" active={focus === TODO_STATUS_ID} onClick={() => pickTile(TODO_STATUS_ID)} />
        <Tile label="In progress" value={countOf(IN_PROGRESS_STATUS_ID)} note="being worked on" active={focus === IN_PROGRESS_STATUS_ID} onClick={() => pickTile(IN_PROGRESS_STATUS_ID)} />
        <Tile label="In review" value={countOf(REVIEW_STATUS_ID)} note="waiting on a reviewer" active={focus === REVIEW_STATUS_ID} onClick={() => pickTile(REVIEW_STATUS_ID)} />
        <Tile label="Done" value={countOf(DONE_STATUS_ID)} note="completed" active={focus === DONE_STATUS_ID} onClick={() => pickTile(DONE_STATUS_ID)} />
      </ul>

      <div className="mt-controls">
        <SegTabs
          tabs={scopeTabs.map((t) => ({ id: t.id, label: `${t.label} ${tabCounts[t.id]}` }))}
          value={scope}
          onChange={(s) => {
            setScope(s)
            setFocus(null)
          }}
          label="Which tasks"
          idPrefix="mt"
        />
        <label className="mt-showdone">
          <input type="checkbox" checked={filters.showDone} onChange={(e) => update({ ...filters, showDone: e.target.checked })} /> Show completed
        </label>
      </div>

      <div className="bd-toolbar mt-toolbar" role="toolbar" aria-label="My tasks filters">
        <div className="bd-toolbar__left">
          <div className="mt-search">
            <i className="bi bi-search" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search my tasks…" aria-label="Search my tasks" autoComplete="off" />
          </div>
          <FilterDropdown label="Project" icon="bi-folder2" options={projects.map((p) => ({ id: p.id, label: p.name }))} selected={filters.projects} onChange={(projectsSel) => update({ ...filters, projects: projectsSel })} />
          <FilterDropdown label="Type" icon="bi-diagram-2" options={taskTypes.filter((t) => t.id !== TYPE_SUBTASK).map((t) => ({ id: t.id, label: t.name, icon: t.icon, iconColor: t.color }))} selected={filters.types} onChange={(types) => update({ ...filters, types })} />
          <FilterDropdown label="Priority" icon="bi-flag" options={priorities.map((p) => ({ id: p, label: p, icon: 'bi-flag-fill', iconColor: priorityColors[p] }))} selected={filters.priorities} onChange={(prios) => update({ ...filters, priorities: prios })} />
          <FilterDropdown label="Status" icon="bi-circle-half" options={boardStatuses.map((s) => ({ id: s.id, label: s.name }))} selected={filters.statuses} onChange={(statuses) => update({ ...filters, statuses })} />
          {hasFilter && (
            <button type="button" className="bd-toolbar__clear" onClick={clearAll}>
              Clear
            </button>
          )}
        </div>
        <div className="mt-group">
          <span className="mt-group__label" id="mt-group-label">
            Group by
          </span>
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
                        key={e.task.id}
                        entry={e}
                        showProject={filters.groupBy !== 'project'}
                        showAssignee={showAssignee}
                        onOpen={() => setTaskParam(e.task.id)}
                        onStatus={(id) => changeStatus(e.task, id)}
                      />
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {openEntry && openTask && (
        <TaskPanel
          key={openTask.id}
          task={openTask}
          members={members}
          statuses={boardStatuses}
          sprint={openEntry.sprint}
          currentUserId={user.id}
          locked={openEntry.sprint?.status === 'Completed'}
          onUpdate={onPanelUpdate}
          onClose={() => setTaskParam(null)}
          onCopied={() => setToast('Link copied')}
        />
      )}

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}

function Tile({ label, value, note, active, onClick }: { label: string; value: number; note: string; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button type="button" className={cx('mt-tile', active && 'is-active')} aria-pressed={active} onClick={onClick}>
        <span className="mt-tile__label">{label}</span>
        <span className="mt-tile__value">{value}</span>
        <span className="mt-tile__note">{note}</span>
      </button>
    </li>
  )
}

interface RowProps {
  entry: Entry
  showProject: boolean
  showAssignee: boolean
  onOpen: () => void
  onStatus: (statusId: number) => void
}

function Row({ entry, showProject, showAssignee, onOpen, onStatus }: RowProps) {
  const { task, project, sprint } = entry
  const { user } = useShell()
  const type = taskTypes.find((t) => t.id === task.typeId) ?? taskTypes[0]
  const locked = sprint?.status === 'Completed'
  const assignee = useMemberOptions(showAssignee ? project.id : 0).find((m) => m.id === task.assigneeId)

  return (
    <tr className="mt-row" onClick={onOpen}>
      <td>
        <div className="mt-title">
          <span className="bd-card__type" title={type.name}>
            <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" />
            <span className="visually-hidden">{type.name}</span>
          </span>
          <span className="bd-card__key">{task.key}</span>
          <button
            type="button"
            className="bl-open"
            onClick={(ev) => {
              ev.stopPropagation()
              onOpen()
            }}
          >
            {task.title}
          </button>
        </div>
      </td>
      <td>{showProject ? <ProjectKey projectKey={project.key || project.name} /> : <span className={cx('mt-sprint', !sprint && 'is-none')}>{sprint ? sprint.name : 'No sprint'}</span>}</td>
      <td>
        <span className="bl-prio" style={{ color: priorityColors[task.priority] }}>
          <i className="bi bi-flag-fill" aria-hidden="true" />
          {task.priority}
        </span>
      </td>
      <td onClick={(ev) => ev.stopPropagation()}>
        <div className="mt-statuscell">
          {showAssignee &&
            (assignee ? (
              <Avatar name={assignee.name} color={assignee.colorCode || undefined} size={20} title={task.assigneeId === user.id ? 'You' : assignee.name} />
            ) : (
              <span className="bd-unassigned" title={task.assigneeId ? 'Assigned' : 'Unassigned'}>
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
