import { useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useProjectData } from '../../components/shell/projectDataContext'
import { Avatar } from '../../components/ui/Avatar'
import type { Person } from '../../components/ui/PersonPicker'
import { SearchSelect } from '../../components/ui/SearchSelect'
import { queryKeys } from '../../hooks/queries'
import { cx } from '../../lib/format'
import { paths } from '../../routes/paths'
import type { BoardStatus, BoardTask, Priority } from '../../types/board'
import type { Project } from '../../types/project'
import { DONE_STATUS_ID, priorityColors, taskTypes, TODO_STATUS_ID, TYPE_EPIC, TYPE_SUBTASK, TYPE_TASK } from '../../lib/taskMeta'

interface ChildRow {
  id: number
  key: string
  title: string
  typeId: number
  priority: Priority
  assigneeId: number | null
  statusId: number
}

interface ChildItemsProps {
  task: BoardTask
  project: Project
  members: ReadonlyArray<Person>
  statuses: ReadonlyArray<BoardStatus>
  currentUserId: number
  locked: boolean
  onNotice: (message: string) => void
}

const SUBTASK_TYPE = taskTypes.find((t) => t.id === TYPE_SUBTASK) ?? taskTypes[0]
// What an epic can contain; every other task contains sub-tasks.
const epicChildTypes = taskTypes.filter((t) => t.name === 'Story' || t.name === 'Task' || t.name === 'Bug')

// "Child work items": every task whose parent is this one (an epic's stories and tasks, a story's tasks, a task's
// sub-tasks), read from the project's loaded tasks. Adding posts flowtick/project/{id}/tasks with parentId
// (an epic gets a Story, Task or Bug; anything else a Sub-task, as in legacy).
export function ChildItems({ task, project, members, statuses, currentUserId, locked, onNotice }: ChildItemsProps) {
  const { tasks, addTask } = useProjectData()
  const queryClient = useQueryClient()
  const isEpic = task.typeId === TYPE_EPIC
  const [open, setOpen] = useState(true)
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [typeId, setTypeId] = useState(TYPE_TASK)
  const [error, setError] = useState(false)
  const [saving, setSaving] = useState(false)

  const rows: ChildRow[] = tasks
    .filter((t) => t.projectId === task.projectId && t.parent?.id === task.id)
    .sort((a, b) => a.id - b.id)
    .map((t) => ({ id: t.id, key: t.key, title: t.title, typeId: t.typeId, priority: t.priority, assigneeId: t.assigneeId, statusId: t.statusId }))
  const done = rows.filter((r) => r.statusId === DONE_STATUS_ID).length

  function cancel() {
    setAdding(false)
    setTitle('')
    setError(false)
  }

  async function submit() {
    if (saving) return
    if (title.trim() === '') {
      setError(true)
      return
    }
    setSaving(true)
    const ok = await addTask(project.id, {
      title: title.trim(),
      typeId: isEpic ? typeId : TYPE_SUBTASK,
      statusId: TODO_STATUS_ID,
      assigneeId: currentUserId || null,
      reviewerId: null,
      reporterId: currentUserId || null,
      parentId: task.id,
      sprintId: task.sprintId,
    })
    setSaving(false)
    if (!ok) return
    void queryClient.invalidateQueries({ queryKey: queryKeys.task(task.id) })
    onNotice(isEpic ? 'Work item added to the epic' : 'Sub-task added')
    cancel()
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      void submit()
    } else if (e.key === 'Escape') {
      e.stopPropagation()
      cancel()
    }
  }

  return (
    <section className="td-sec" aria-labelledby="td-child-title">
      <div className="td-sec__head">
        <button type="button" className="td-sec__toggle" aria-expanded={open} aria-controls="td-child-body" onClick={() => setOpen((v) => !v)}>
          <i className={cx('bi bi-chevron-right', open && 'is-open')} aria-hidden="true" />
          <h3 className="td-sec__title" id="td-child-title">
            Child work items {rows.length > 0 && <span className="ui-count">{done}/{rows.length}</span>}
          </h3>
        </button>
        {!locked && (
          <button
            type="button"
            className="ft-iconbtn"
            aria-label={isEpic ? 'Add a work item to this epic' : 'Add a sub-task'}
            title={isEpic ? 'Add work item' : 'Add sub-task'}
            onClick={() => {
              setOpen(true)
              setAdding(true)
            }}
          >
            <i className="bi bi-plus-lg" aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div id="td-child-body">
          {rows.length > 0 && (
            <>
              <div className="ui-progress" role="progressbar" aria-label="Child items done" aria-valuemin={0} aria-valuemax={rows.length} aria-valuenow={done}>
                <div className="ui-progress__bar" style={{ width: `${(done / rows.length) * 100}%` }} />
              </div>
              <div className="td-tablewrap">
                <table className="ui-table td-table">
                  <caption className="visually-hidden">{isEpic ? 'Work items in this epic' : 'Sub-tasks'}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Work</th>
                      <th scope="col" className="td-col-prio">
                        Priority
                      </th>
                      <th scope="col" className="td-col-assignee">
                        Assignee
                      </th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const type = taskTypes.find((t) => t.id === r.typeId) ?? SUBTASK_TYPE
                      const status = statuses.find((s) => s.id === r.statusId)
                      const who = members.find((m) => m.id === r.assigneeId)
                      return (
                        <tr key={r.id}>
                          <td>
                            <Link to={paths.task(r.key, project.id)} className="td-work">
                              <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" />
                              <span className="bd-card__key">{r.key}</span>
                              <span className="td-work__title">{r.title}</span>
                            </Link>
                          </td>
                          <td className="td-col-prio">
                            <span className="bl-prio" style={{ color: priorityColors[r.priority] }}>
                              <i className="bi bi-flag-fill" aria-hidden="true" />
                              {r.priority}
                            </span>
                          </td>
                          <td className="td-col-assignee">
                            {who ? (
                              <span className="bl-person">
                                <Avatar name={who.name} color={who.colorCode} size={20} />
                                <span>{who.name}</span>
                              </span>
                            ) : (
                              <span className="text-secondary">Unassigned</span>
                            )}
                          </td>
                          <td>
                            <span className="bl-status">
                              <span className="bd-dot" style={{ background: status?.color }} aria-hidden="true" />
                              {status?.name}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {rows.length === 0 && !adding && <p className="td-empty">{isEpic ? 'No work items in this epic yet.' : 'No sub-tasks yet.'}</p>}

          {adding && (
            <div className="td-add">
              {isEpic ? (
                <SearchSelect
                  className="td-add__type"
                  options={epicChildTypes.map((t) => ({ value: String(t.id), label: t.name, icon: t.icon, iconColor: t.color }))}
                  value={String(typeId)}
                  onChange={(v) => setTypeId(Number(v))}
                  placeholder="Type"
                  label="Type of work item"
                  searchable={false}
                  menuMinWidth={150}
                />
              ) : (
                <span className="td-add__fixed">
                  <i className={cx('bi', SUBTASK_TYPE.icon)} style={{ color: SUBTASK_TYPE.color }} aria-hidden="true" /> Sub-task
                </span>
              )}
              <input
                className={cx('bl-add__input', error && 'is-invalid')}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setError(false)
                }}
                onKeyDown={onKeyDown}
                placeholder="What needs to be done?"
                aria-label="Title"
                autoComplete="off"
                autoFocus
              />
              <button type="button" className="bd-quick__btn is-primary" disabled={saving} onClick={() => void submit()}>
                {saving ? 'Adding…' : 'Add'}
              </button>
              <button type="button" className="bd-quick__btn" disabled={saving} onClick={cancel}>
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
