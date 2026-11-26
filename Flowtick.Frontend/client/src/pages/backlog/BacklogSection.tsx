import { useDroppable } from '@dnd-kit/core'
import { useState, type KeyboardEvent } from 'react'
import { Dropdown } from 'react-bootstrap'
import { cx } from '../../lib/format'
import type { BoardTask } from '../../types/board'
import { SearchSelect, type SearchSelectOption } from '../../components/ui/SearchSelect'
import { creatableTypes } from '../board/boardData'
import type { BacklogSort } from './backlogUtils'
import { TaskRows, type RowHandlers } from './TaskRows'

// Same order as the legacy type menu.
const typeOrder = ['Epic', 'Story', 'Task', 'Bug']
const typeOptions: SearchSelectOption[] = [...creatableTypes].sort((a, b) => typeOrder.indexOf(a.name) - typeOrder.indexOf(b.name)).map((t) => ({ value: String(t.id), label: t.name, icon: t.icon, iconColor: t.color }))

const sortLabels: Record<BacklogSort, string> = {
  default: 'Default order',
  priority: 'Priority',
  key: 'Task key',
  title: 'Title',
}

interface BacklogSectionProps extends RowHandlers {
  /** Backlog tasks after the filters and sorting (what is listed). */
  tasks: BoardTask[]
  /** All backlog tasks (what the numbers count). */
  allTasks: BoardTask[]
  open: boolean
  filtered: boolean
  sort: BacklogSort
  onSort: (sort: BacklogSort) => void
  onToggle: () => void
  onAddTask: (draft: { title: string; typeId: number }) => void
}

// Tasks that are not in any sprint, with the quick "add task" row.
export function BacklogSection({ tasks, allTasks, open, filtered, sort, onSort, onToggle, onAddTask, ...handlers }: BacklogSectionProps) {
  const { setNodeRef, isOver } = useDroppable({ id: 'backlog' })
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [typeId, setTypeId] = useState(creatableTypes[0].id)
  const [error, setError] = useState(false)

  const highPriority = allTasks.filter((t) => t.priority === 'High').length
  const unassigned = allTasks.filter((t) => t.assigneeId === null).length

  function submit() {
    if (title.trim() === '') {
      setError(true)
      return
    }
    onAddTask({ title: title.trim(), typeId })
    setTitle('')
    setError(false)
  }

  function cancel() {
    setAdding(false)
    setTitle('')
    setError(false)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    } else if (e.key === 'Escape') cancel()
  }

  return (
    <section ref={setNodeRef} className={cx('bl-panel is-backlog', isOver && 'is-over')} aria-label="Backlog">
      <div className="bl-panel__head">
        <button type="button" className="bl-panel__toggle" aria-expanded={open} aria-controls="bl-backlog-body" onClick={onToggle}>
          <i className={cx('bi bi-chevron-right bl-panel__chev', open && 'is-open')} aria-hidden="true" />
          <span className="bl-panel__name">Backlog</span>
          <span className="ui-count ms-0">{allTasks.length} items</span>
        </button>

        <div className="bl-panel__actions">
          <Dropdown>
            <Dropdown.Toggle as="button" type="button" bsPrefix="bl-act" aria-label={`Sort the backlog. Now: ${sortLabels[sort]}`}>
              <i className="bi bi-arrow-down-up" aria-hidden="true" /> {sort === 'default' ? 'Sort' : sortLabels[sort]}
            </Dropdown.Toggle>
            <Dropdown.Menu popperConfig={{ strategy: 'fixed' }}>
              <Dropdown.Header>Sort by</Dropdown.Header>
              {(Object.keys(sortLabels) as BacklogSort[]).map((s) => (
                <Dropdown.Item key={s} as="button" type="button" active={s === sort} onClick={() => onSort(s)}>
                  {sortLabels[s]}
                  {s === sort && <i className="bi bi-check-lg ms-auto" aria-hidden="true" />}
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown>
          <button
            type="button"
            className="bl-act is-start"
            onClick={() => {
              if (!open) onToggle()
              setAdding(true)
            }}
          >
            <i className="bi bi-plus-lg" aria-hidden="true" /> Add task
          </button>
        </div>
      </div>

      {open && (
        <div className="bl-panel__body" id="bl-backlog-body">
          <div className="bl-stats">
            <div className="bl-stats__row">
              <div className="bl-stat">
                <i className="bi bi-flag-fill" style={{ color: '#dc2626' }} aria-hidden="true" />
                <span className="bl-stat__label">High priority</span>
                <span className="bl-stat__value" style={{ color: '#dc2626' }}>
                  {highPriority}
                </span>
              </div>
              <div className="bl-stat">
                <i className="bi bi-person-dash" aria-hidden="true" />
                <span className="bl-stat__label">Unassigned</span>
                <span className="bl-stat__value">{unassigned}</span>
              </div>
              <div className="bl-stat">
                <i className="bi bi-stack" aria-hidden="true" />
                <span className="bl-stat__label">Not in a sprint</span>
                <span className="bl-stat__value">{allTasks.length}</span>
              </div>
            </div>
          </div>

          <TaskRows
            tasks={tasks}
            sprintId={null}
            locked={false}
            caption="Backlog tasks"
            emptyText={filtered ? 'No backlog tasks match the filters.' : 'The backlog is empty. Add a task below.'}
            {...handlers}
          />

          {adding ? (
            <div className="bl-add">
              <SearchSelect
                className="bl-add__type"
                options={typeOptions}
                value={String(typeId)}
                onChange={(v) => setTypeId(Number(v))}
                placeholder="Type"
                label="Task type"
                searchable={false}
                menuMinWidth={150}
              />
              <input
                className={cx('bl-add__input', error && 'is-invalid')}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setError(false)
                }}
                onKeyDown={onKeyDown}
                placeholder="What needs to be done?"
                aria-label="Task title"
                autoComplete="off"
                autoFocus
              />
              <button type="button" className="bd-quick__btn is-primary" onClick={submit}>
                Add task
              </button>
              <button type="button" className="bd-quick__btn" onClick={cancel}>
                Cancel
              </button>
              {error && (
                <span className="ft-error" role="alert">
                  Write a title first.
                </span>
              )}
            </div>
          ) : (
            <button type="button" className="bl-addline" onClick={() => setAdding(true)}>
              <i className="bi bi-plus-lg" aria-hidden="true" /> Add task
            </button>
          )}
        </div>
      )}
    </section>
  )
}
