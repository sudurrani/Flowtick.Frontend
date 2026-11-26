import { useState } from 'react'
import { Card } from '../../../components/ui/Card'
import { SegTabs } from '../../../components/ui/SegTabs'
import { cx } from '../../../lib/format'
import { whatsNext, whatsNextTabs, type WhatsNextTab } from '../dashboardData'

export function WhatsNext() {
  const [tab, setTab] = useState<WhatsNextTab>('worked')
  const items = whatsNext[tab]

  return (
    <Card
      id="dash-next"
      title="What's next"
      actions={<SegTabs tabs={whatsNextTabs} value={tab} onChange={setTab} label="Recent work" idPrefix="dash-next" />}
    >
      <div role="tabpanel" id="dash-next-panel" aria-labelledby={`dash-next-tab-${tab}`}>
        {items.length === 0 ? (
          <p className="dash-empty-text">You&apos;re all done for now. Check back soon to find out what&apos;s next.</p>
        ) : (
          <ul className="dash-list dash-list--gap">
            {items.map((item) => (
              <li key={item.id} className="dash-work">
                <span className="dash-work__icon" aria-hidden="true">
                  <i className={cx('bi', item.icon)} />
                </span>
                <div className="min-w-0 flex-grow-1">
                  <div className="dash-work__title">{item.title}</div>
                  <div className="dash-work__meta">{item.meta}</div>
                </div>
                <span className="dash-work__date">{item.date}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
