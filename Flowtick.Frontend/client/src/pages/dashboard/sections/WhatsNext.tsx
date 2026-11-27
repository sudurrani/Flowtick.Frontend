import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { MyTask } from '../../../api/myTasks'
import { Card } from '../../../components/ui/Card'
import { SegTabs } from '../../../components/ui/SegTabs'
import { cx } from '../../../lib/format'
import { boardStatuses, typeById } from '../../../lib/taskMeta'
import { taskHref, type MyWork } from '../useDashboardData'

type Tab = 'todo' | 'review' | 'reported'

const tabs: ReadonlyArray<{ id: Tab; label: string }> = [
  { id: 'todo', label: 'Up next' },
  { id: 'review', label: 'In review' },
  { id: 'reported', label: 'Reported by me' },
]

const empty: Record<Tab, string> = {
  todo: 'Your To Do list is empty.',
  review: 'None of your tasks are waiting for review.',
  reported: 'Nothing you reported is still open.',
}

const MAX_ROWS = 6

// Next work for the signed-in person: their To Do tasks, their tasks waiting in Review, and open tasks they reported.
export function WhatsNext({ work }: { work: MyWork }) {
  const [tab, setTab] = useState<Tab>('todo')
  const items: MyTask[] = tab === 'todo' ? work.todo : tab === 'review' ? work.inReview : work.reportedOpen

  return (
    <Card id="dash-next" title="What's next" actions={<SegTabs tabs={tabs} value={tab} onChange={setTab} label="Next work" idPrefix="dash-next" />}>
      <div role="tabpanel" id="dash-next-panel" aria-labelledby={`dash-next-tab-${tab}`}>
        {work.status !== 'ready' ? (
          <p className="dash-empty-text">{work.status === 'loading' ? 'Loading…' : 'Your tasks could not be loaded.'}</p>
        ) : items.length === 0 ? (
          <p className="dash-empty-text">{empty[tab]}</p>
        ) : (
          <ul className="dash-list dash-list--gap">
            {items.slice(0, MAX_ROWS).map((t) => {
              const type = typeById(t.typeId)
              return (
                <li key={t.id}>
                  <Link to={taskHref(t)} className="dash-work">
                    <span className="dash-work__icon" aria-hidden="true">
                      <i className={cx('bi', type.icon)} style={{ color: type.color }} />
                    </span>
                    <div className="min-w-0 flex-grow-1">
                      <div className="dash-work__title">
                        {t.code} · {t.title}
                      </div>
                      <div className="dash-work__meta">
                        {t.projectName} · {boardStatuses.find((s) => s.id === t.statusId)?.name}
                      </div>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        {items.length > MAX_ROWS && <p className="dash-empty-text">And {items.length - MAX_ROWS} more in My tasks.</p>}
      </div>
    </Card>
  )
}
