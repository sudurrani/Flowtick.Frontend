import { useRef, useState } from 'react'
import { Form } from 'react-bootstrap'
import { getComments, getHistory, getWorkLog } from '../../pages/board/boardData'
import { isEmptyHtml } from '../../lib/richText'
import type { TaskComment } from '../../types/board'
import { Avatar } from '../ui/Avatar'
import type { Person } from '../ui/PersonPicker'
import { SegTabs } from '../ui/SegTabs'
import { LazyRichEditor } from './LazyRichEditor'
import { RichHtml } from './RichHtml'
import './activity.css'

type ActivityTab = 'all' | 'comments' | 'history' | 'worklog'

const tabs: ReadonlyArray<{ id: ActivityTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'comments', label: 'Comments' },
  { id: 'history', label: 'History' },
  { id: 'worklog', label: 'Work log' },
]

interface ActivityFeedProps {
  members: ReadonlyArray<Person>
  currentUserId: number
  /** Completed sprint: the comment box is hidden. */
  locked: boolean
  /** Hours already logged on the task, so the Work log tab adds up to the task's Time spent. */
  spentHours?: number
  /** "rich" = the editor with images (task page); "plain" = a text box (side panel). */
  composer: 'rich' | 'plain'
  /** Prefix for element ids, so two feeds on a page would not clash. */
  idPrefix: string
}

type FeedItem =
  | { kind: 'comment'; id: string; age: number; authorId: number; time: string; text: string }
  | { kind: 'history'; id: string; age: number; authorId: number; time: string; text: string; changes: Array<{ field: string; from: string; to: string }> }
  | { kind: 'work'; id: string; age: number; authorId: number; time: string; hours: number; note: string }

// Comments, history and work log of a task, with the box for a new comment.
// Sample data for now; new comments live in this component only.
// TODO (Step 4): flowtick/task/{id}/comments (GET, POST) and the task's logs.
export function ActivityFeed({ members, currentUserId, locked, spentHours, composer, idPrefix }: ActivityFeedProps) {
  const [tab, setTab] = useState<ActivityTab>('all')
  const [comments, setComments] = useState<TaskComment[]>(getComments)
  const [draft, setDraft] = useState('')
  // Changing the key starts a fresh editor after a comment is sent.
  const [composerKey, setComposerKey] = useState(0)
  const nextId = useRef(100)
  const history = getHistory()
  const workLog = getWorkLog(spentHours)

  const nameOf = (id: number) => members.find((m) => m.id === id)?.name ?? 'Someone'
  const colorOf = (id: number) => members.find((m) => m.id === id)?.colorCode
  const totalHours = workLog.reduce((sum, w) => sum + w.hours, 0)

  const items: FeedItem[] = [
    ...comments.map((c): FeedItem => ({ kind: 'comment', id: `c${c.id}`, age: c.age, authorId: c.authorId, time: c.time, text: c.text })),
    ...history.map((h): FeedItem => ({ kind: 'history', id: `h${h.id}`, age: h.age, authorId: h.authorId, time: h.time, text: h.text, changes: h.changes ?? [] })),
    ...workLog.map((w): FeedItem => ({ kind: 'work', id: `w${w.id}`, age: w.age, authorId: w.authorId, time: w.time, hours: w.hours, note: w.note })),
  ]
    .filter((i) => tab === 'all' || (tab === 'comments' && i.kind === 'comment') || (tab === 'history' && i.kind === 'history') || (tab === 'worklog' && i.kind === 'work'))
    .sort((a, b) => b.age - a.age) // oldest first, newest next to the comment box

  const canSend = composer === 'rich' ? !isEmptyHtml(draft) : draft.trim() !== ''

  function send() {
    if (!canSend) return
    nextId.current += 1
    setComments((prev) => [...prev, { id: nextId.current, authorId: currentUserId, text: draft, time: 'Just now', age: 0 }])
    setDraft('')
    setComposerKey((k) => k + 1)
  }

  return (
    <section className="act" aria-labelledby={`${idPrefix}-title`}>
      <div className="act__head">
        <h3 className="act__title" id={`${idPrefix}-title`}>
          Activity
        </h3>
        <SegTabs tabs={tabs} value={tab} onChange={setTab} label="Activity filter" idPrefix={idPrefix} />
      </div>

      <div role="tabpanel" id={`${idPrefix}-panel`} aria-labelledby={`${idPrefix}-tab-${tab}`}>
        {items.length === 0 ? (
          <p className="act__empty">Nothing here yet.</p>
        ) : (
          <ul className="act__feed">
            {items.map((i) => (
              <li key={i.id}>
                <Avatar name={nameOf(i.authorId)} color={colorOf(i.authorId)} size={24} />
                <div className="act__main">
                  <div className="act__who">
                    <strong>{nameOf(i.authorId)}</strong>
                    {i.kind === 'history' && <> {i.text}</>}
                    {i.kind === 'work' && <> logged {i.hours}h</>}
                    <span>{i.time}</span>
                  </div>
                  {i.kind === 'comment' && <RichHtml html={i.text} className="act__body" />}
                  {i.kind === 'work' && <p className="act__note">{i.note}</p>}
                  {i.kind === 'history' && i.changes.length > 0 && (
                    <ul className="act__changes">
                      {i.changes.map((c) => (
                        <li key={c.field}>
                          <span className="act__field">{c.field}</span>
                          <span className="act__from">{c.from}</span>
                          <i className="bi bi-arrow-right" aria-hidden="true" />
                          <span className="act__to">{c.to}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {tab === 'worklog' && <p className="act__total">Total logged: {totalHours}h</p>}
      </div>

      {!locked && (
        <div className="act__composer">
          <Avatar name={nameOf(currentUserId)} color={colorOf(currentUserId)} size={28} />
          <div className="act__box">
            {composer === 'rich' ? (
              <LazyRichEditor key={composerKey} value="" compact label="Add a comment" placeholder="Add a comment… paste a screenshot to attach it" onChange={setDraft} />
            ) : (
              <Form.Control as="textarea" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a comment…" aria-label="Add a comment" />
            )}
            <div className="d-flex justify-content-end mt-2">
              <button type="button" className="bd-quick__btn is-primary" disabled={!canSend} onClick={send}>
                Comment
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
