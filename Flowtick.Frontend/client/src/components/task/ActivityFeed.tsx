import { useState } from 'react'
import { Form } from 'react-bootstrap'
import { useQueryClient } from '@tanstack/react-query'
import { addComment } from '../../api/taskDetail'
import { queryKeys, useTaskDetail } from '../../hooks/queries'
import { parseApiError } from '../../lib/apiError'
import { isEmptyHtml } from '../../lib/richText'
import { Avatar } from '../ui/Avatar'
import type { Person } from '../ui/PersonPicker'
import { SegTabs } from '../ui/SegTabs'
import { useToast } from '../ui/toastContext'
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
  /** Gateway id of the task; comments and history come from GET flowtick/tasks/{id}. */
  taskId: number
  members: ReadonlyArray<Person>
  currentUserId: number
  /** Completed sprint: the comment box is hidden. */
  locked: boolean
  /** "rich" = the editor with images (task page); "plain" = a text box (side panel). */
  composer: 'rich' | 'plain'
  /** Prefix for element ids, so two feeds on a page would not clash. */
  idPrefix: string
  /** Uploads a pasted image (task page); without it images are embedded in the comment. */
  onUploadImage?: (file: File) => Promise<string>
}

type FeedItem =
  | { kind: 'comment'; id: string; at: string; name: string; color?: string; html: string }
  | { kind: 'history'; id: string; at: string; name: string; color?: string; text: string; changes: Array<{ field: string; from: string; to: string }> }

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** Plain text from the side panel's box, as paragraphs (comments are stored as HTML). */
const textToHtml = (text: string) =>
  text
    .trim()
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('')

const timeOf = (iso: string) => {
  const t = new Date(iso).getTime()
  return Number.isNaN(t) ? 0 : t
}

function formatWhen(iso: string, now: number): string {
  const t = timeOf(iso)
  if (!t) return ''
  const minutes = Math.round((now - t) / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const d = new Date(t)
  const sameYear = d.getFullYear() === new Date(now).getFullYear()
  return d.toLocaleString(undefined, { day: 'numeric', month: 'short', year: sameYear ? undefined : 'numeric', hour: '2-digit', minute: '2-digit' })
}

// Comments and history of a task, with the box for a new comment. Comments can only be added (the gateway
// has no edit or delete). The work log has no endpoint yet, so its tab says so.
export function ActivityFeed({ taskId, members, currentUserId, locked, composer, idPrefix, onUploadImage }: ActivityFeedProps) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const detail = useTaskDetail(taskId)
  const [tab, setTab] = useState<ActivityTab>('all')
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  // Changing the key starts a fresh editor after a comment is sent.
  const [composerKey, setComposerKey] = useState(0)
  const [now] = useState(() => Date.now())

  const member = (id: number) => members.find((m) => m.id === id)
  const me = member(currentUserId)

  const items: FeedItem[] = [
    ...(detail.data?.comments ?? []).map(
      (c): FeedItem => ({ kind: 'comment', id: `c${c.id}`, at: c.at, name: member(c.userId)?.name || c.userName || 'Someone', color: member(c.userId)?.colorCode || undefined, html: c.html }),
    ),
    ...(detail.data?.logs ?? []).map(
      (l, i): FeedItem => ({ kind: 'history', id: `h${i}`, at: l.at, name: l.userName || 'Someone', color: l.colorCode || undefined, text: l.text, changes: l.changes }),
    ),
  ]
    .filter((i) => tab === 'all' || (tab === 'comments' && i.kind === 'comment') || (tab === 'history' && i.kind === 'history'))
    .sort((a, b) => timeOf(a.at) - timeOf(b.at)) // oldest first, newest next to the comment box

  const canSend = !sending && (composer === 'rich' ? !isEmptyHtml(draft) : draft.trim() !== '')

  async function send() {
    if (!canSend) return
    setSending(true)
    try {
      await addComment(taskId, composer === 'rich' ? draft : textToHtml(draft))
      setDraft('')
      setComposerKey((k) => k + 1)
      await queryClient.invalidateQueries({ queryKey: queryKeys.task(taskId) })
    } catch (err) {
      toast.error(`The comment was not sent: ${parseApiError(err).message}`)
    } finally {
      setSending(false)
    }
  }

  let body
  if (tab === 'worklog') {
    body = (
      <p className="act__empty">
        Logging work on a task is not available yet. <span className="ft-soon">Soon</span>
      </p>
    )
  } else if (detail.isPending && detail.fetchStatus !== 'idle') {
    body = <p className="act__empty">Loading activity…</p>
  } else if (detail.isError) {
    body = (
      <p className="act__empty">
        Activity could not be loaded.{' '}
        <button type="button" className="td-link" onClick={() => void detail.refetch()}>
          Try again
        </button>
      </p>
    )
  } else if (items.length === 0) {
    body = <p className="act__empty">Nothing here yet.</p>
  } else {
    body = (
      <ul className="act__feed">
        {items.map((i) => (
          <li key={i.id}>
            <Avatar name={i.name} color={i.color} size={24} />
            <div className="act__main">
              <div className="act__who">
                <strong>{i.name}</strong>
                {i.kind === 'history' && <> {i.text.charAt(0).toLowerCase() + i.text.slice(1)}</>}
                <span>{formatWhen(i.at, now)}</span>
              </div>
              {i.kind === 'comment' && <RichHtml html={i.html} className="act__body" />}
              {i.kind === 'history' && i.changes.length > 0 && (
                <ul className="act__changes">
                  {i.changes.map((c, n) => (
                    <li key={`${c.field}-${n}`}>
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
    )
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
        {body}
      </div>

      {!locked && tab !== 'worklog' && (
        <div className="act__composer">
          <Avatar name={me?.name ?? 'You'} color={me?.colorCode || undefined} size={28} />
          <div className="act__box">
            {composer === 'rich' ? (
              <LazyRichEditor key={composerKey} value="" compact label="Add a comment" placeholder="Add a comment… paste a screenshot to attach it" onChange={setDraft} onUploadImage={onUploadImage} />
            ) : (
              <Form.Control as="textarea" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a comment…" aria-label="Add a comment" disabled={sending} />
            )}
            <div className="d-flex justify-content-end mt-2">
              <button type="button" className="bd-quick__btn is-primary" disabled={!canSend} onClick={() => void send()}>
                {sending ? 'Sending…' : 'Comment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
