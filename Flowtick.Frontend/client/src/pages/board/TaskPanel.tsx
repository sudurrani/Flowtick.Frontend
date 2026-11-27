import { Offcanvas } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { ActivityFeed } from '../../components/task/ActivityFeed'
import { RichHtml } from '../../components/task/RichHtml'
import { Avatar } from '../../components/ui/Avatar'
import { PersonPicker, type Person } from '../../components/ui/PersonPicker'
import { SearchSelect } from '../../components/ui/SearchSelect'
import { useTaskDetail } from '../../hooks/queries'
import { cx } from '../../lib/format'
import { isEmptyHtml } from '../../lib/richText'
import { paths } from '../../routes/paths'
import type { BoardStatus, BoardTask, Priority, Sprint } from '../../types/board'
import { DONE_STATUS_ID, priorities, priorityColors, taskTypes } from '../../lib/taskMeta'

interface TaskPanelProps {
  task: BoardTask
  members: ReadonlyArray<Person>
  statuses: ReadonlyArray<BoardStatus>
  sprint?: Sprint
  currentUserId: number
  locked: boolean
  onUpdate: (taskId: number, patch: Partial<BoardTask>) => void
  onClose: () => void
  onCopied: () => void
}

// Task detail as a side panel over the board (the legacy page showed it as a modal).
// Status, assignee and reviewer save through the shared store (priority stays on screen: no server field).
// Description, comments and history come from GET flowtick/tasks/{id}; the full page edits the rest.
export function TaskPanel({ task, members, statuses, sprint, currentUserId, locked, onUpdate, onClose, onCopied }: TaskPanelProps) {
  const type = taskTypes.find((t) => t.id === task.typeId) ?? taskTypes[0]
  const status = statuses.find((s) => s.id === task.statusId)
  const person = (id: number | null) => members.find((m) => m.id === id)
  const assignee = person(task.assigneeId)
  const reviewer = person(task.reviewerId)
  const reporter = person(task.reporterId)
  const done = task.subtasks.filter((s) => s.statusId === DONE_STATUS_ID).length
  // The lists carry no description; it comes with the task itself.
  const detail = useTaskDetail(task.id)
  const description = detail.data ? detail.data.description : task.description

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      onCopied()
    } catch {
      // Clipboard can be blocked; nothing to do.
    }
  }

  const personTrigger = (p: Person | undefined) =>
    p ? (
      <>
        <Avatar name={p.name} color={p.colorCode} size={20} />
        <span>{p.name}</span>
      </>
    ) : (
      <>
        <span className="bd-unassigned" aria-hidden="true">
          <i className="bi bi-person" />
        </span>
        <span className="text-secondary">Unassigned</span>
      </>
    )

  return (
    <Offcanvas show onHide={onClose} placement="end" className="bd-panel" backdropClassName="bd-panel__backdrop" aria-labelledby="bd-panel-title">
      <div className="bd-panel__bar">
        <span className="bd-panel__type">
          <i className={cx('bi', type.icon)} style={{ color: type.color }} aria-hidden="true" />
          {type.name}
        </span>
        <span className="bd-panel__key">{task.key}</span>
        <span className="ms-auto d-flex gap-1">
          <button type="button" className="ft-iconbtn" onClick={copyLink} aria-label="Copy link to this task" title="Copy link">
            <i className="bi bi-link-45deg" aria-hidden="true" />
          </button>
          <Link to={paths.task(task.key, task.projectId)} className="ft-iconbtn" aria-label="Open as a full page" title="Open as a full page" onClick={onClose}>
            <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
          </Link>
          <button type="button" className="ft-iconbtn" onClick={onClose} aria-label="Close panel">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </span>
      </div>

      <Offcanvas.Body className="bd-panel__body">
        <h2 className="bd-panel__title" id="bd-panel-title">
          {task.title}
        </h2>

        {locked && (
          <p className="bd-panel__locked" role="status">
            <i className="bi bi-lock" aria-hidden="true" /> {sprint?.name} is completed, so this task is read-only.
          </p>
        )}

        <div className="bd-panel__quick">
          <SearchSelect
            className="bd-panel__sel"
            options={statuses.map((s) => ({ value: String(s.id), label: s.name, dot: s.color }))}
            value={String(task.statusId)}
            onChange={(v) => onUpdate(task.id, { statusId: Number(v) })}
            placeholder="Status"
            label={`Status: ${status?.name ?? 'None'}. Change status`}
            searchable={false}
            menuMinWidth={170}
            disabled={locked}
          />
          <SearchSelect
            className="bd-panel__sel"
            options={priorities.map((p) => ({ value: p, label: p, icon: 'bi-flag-fill', iconColor: priorityColors[p] }))}
            value={task.priority}
            onChange={(v) => onUpdate(task.id, { priority: v as Priority })}
            placeholder="Priority"
            label={`Priority: ${task.priority}. Change priority`}
            searchable={false}
            menuMinWidth={170}
            disabled={locked}
          />
        </div>

        <dl className="bd-panel__fields">
          <div>
            <dt>Assignee</dt>
            <dd>
              {locked ? (
                <span className="bd-panel__person">{personTrigger(assignee)}</span>
              ) : (
                <PersonPicker people={members} value={task.assigneeId} onChange={(id) => onUpdate(task.id, { assigneeId: id })} label={`Assignee: ${assignee?.name ?? 'Unassigned'}. Change assignee`} className="bd-panel__pick">
                  {personTrigger(assignee)}
                </PersonPicker>
              )}
            </dd>
          </div>
          <div>
            <dt>Reviewer</dt>
            <dd>
              {locked ? (
                <span className="bd-panel__person">{personTrigger(reviewer)}</span>
              ) : (
                <PersonPicker people={members} value={task.reviewerId} onChange={(id) => onUpdate(task.id, { reviewerId: id })} label={`Reviewer: ${reviewer?.name ?? 'Unassigned'}. Change reviewer`} className="bd-panel__pick">
                  {personTrigger(reviewer)}
                </PersonPicker>
              )}
            </dd>
          </div>
          <div>
            <dt>Reporter</dt>
            <dd>
              <span className="bd-panel__person">{personTrigger(reporter)}</span>
            </dd>
          </div>
          <div>
            <dt>Sprint</dt>
            <dd>{sprint ? sprint.name : <span className="text-secondary">None</span>}</dd>
          </div>
          <div>
            <dt>Epic</dt>
            <dd>
              {task.parent ? (
                <span className="bd-card__epic">
                  <i className="bi bi-lightning" aria-hidden="true" />
                  {task.parent.title}
                </span>
              ) : (
                <span className="text-secondary">None</span>
              )}
            </dd>
          </div>
          <div>
            <dt>Labels</dt>
            <dd>
              {task.labels.length > 0 ? task.labels.map((l) => <span key={l} className="bd-card__label me-1">{l}</span>) : <span className="text-secondary">None</span>}
            </dd>
          </div>
        </dl>

        <section className="bd-panel__section" aria-labelledby="bd-desc">
          <h3 className="bd-panel__h" id="bd-desc">
            Description
          </h3>
          {detail.isPending && detail.fetchStatus !== 'idle' ? (
            <p className="bd-panel__empty">Loading…</p>
          ) : isEmptyHtml(description) ? (
            <p className="bd-panel__empty">No description.</p>
          ) : (
            <RichHtml html={description} className="bd-panel__text" />
          )}
        </section>

        <section className="bd-panel__section" aria-labelledby="bd-subs">
          <h3 className="bd-panel__h" id="bd-subs">
            Sub-tasks
            {task.subtasks.length > 0 && <span className="ui-count">{done}/{task.subtasks.length}</span>}
          </h3>
          {task.subtasks.length === 0 ? (
            <p className="bd-panel__empty">No sub-tasks yet.</p>
          ) : (
            <>
              <div className="ui-progress" role="progressbar" aria-label="Sub-tasks done" aria-valuemin={0} aria-valuemax={task.subtasks.length} aria-valuenow={done}>
                <div className="ui-progress__bar" style={{ width: `${(done / task.subtasks.length) * 100}%` }} />
              </div>
              <ul className="bd-panel__list">
                {task.subtasks.map((s) => {
                  const st = statuses.find((x) => x.id === s.statusId)
                  return (
                    <li key={s.key}>
                      <span className="bd-card__key">{s.key}</span>
                      <span className="bd-panel__sub">{s.title}</span>
                      <span className="bd-panel__substatus">
                        <span className="bd-dot" style={{ background: st?.color }} aria-hidden="true" />
                        {st?.name}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </section>

        <ActivityFeed taskId={task.id} members={members} currentUserId={currentUserId} locked={locked} composer="plain" idPrefix="bd-act" />
      </Offcanvas.Body>
    </Offcanvas>
  )
}
