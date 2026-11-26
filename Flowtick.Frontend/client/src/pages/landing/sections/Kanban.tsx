import type { CSSProperties } from 'react'
import type { KanbanColumnData } from '../landingData'

interface KanbanProps {
  columns: KanbanColumnData[]
  style?: CSSProperties
}

// Read-only sample board used in the hero mock-up and the product showcase.
export function Kanban({ columns, style }: KanbanProps) {
  return (
    <div className="kanban" style={style}>
      {columns.map((col) => (
        <div className="kcol" key={col.title}>
          <h6>
            {col.title} <em>{col.cards.length}</em>
          </h6>
          {col.cards.map((card) => (
            <div className="kcard" key={card.title}>
              <span className={`tag ${card.tag}`}>{card.tagLabel}</span>
              <p>{card.title}</p>
              <div className="kmeta">
                <span>
                  {card.metaIcon && <i className="bi bi-calendar3" />} {card.meta}
                </span>
                <span>
                  {card.avatars.map((a) => (
                    <span className="av" style={{ background: a.color }} key={a.letter}>
                      {a.letter}
                    </span>
                  ))}
                </span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
