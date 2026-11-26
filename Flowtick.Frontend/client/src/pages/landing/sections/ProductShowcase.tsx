import { useEffect, useState, type ReactNode } from 'react'
import { Col, Container, Row } from 'react-bootstrap'
import {
  backlogItems,
  backlogSprint,
  showcaseColumns,
  showcaseTabs,
  timesheetRows,
  type BacklogRow,
  type ShowcaseTabId,
} from '../landingData'
import { Kanban } from './Kanban'

/**
 * Shows a real screenshot when /screens/<name>.png exists in client/public/screens,
 * otherwise falls back to the CSS mock-up passed as children.
 */
function ShotSlot({ name, children }: { name: ShowcaseTabId; children: ReactNode }) {
  const [loaded, setLoaded] = useState<ShowcaseTabId | null>(null)
  useEffect(() => {
    const img = new Image()
    img.onload = () => setLoaded(name)
    img.src = `/screens/${name}.png`
  }, [name])
  if (loaded === name) {
    return <img className="shot-img" src={`/screens/${name}.png`} alt={`Flowtick ${name} view`} />
  }
  return <>{children}</>
}

function BacklogTable() {
  const row = (r: BacklogRow) => (
    <tr key={r.key}>
      <td>{r.key}</td>
      <td className="t">{r.title}</td>
      <td>{r.assignee}</td>
      <td><span className={`st ${r.status}`}>{r.statusLabel}</span></td>
      <td>{r.points}</td>
    </tr>
  )
  return (
    <div className="table-responsive">
      <table className="tbl">
        <thead>
          <tr><th>Key</th><th>Title</th><th>Assignee</th><th>Status</th><th>Pts</th></tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={5} className="sprint-head">
              <i className="bi bi-lightning-charge-fill me-1" />{backlogSprint.name}
            </td>
          </tr>
          {backlogSprint.rows.map(row)}
          <tr>
            <td colSpan={5} className="sprint-head" style={{ background: '#eef2f7', color: '#475569' }}>Backlog</td>
          </tr>
          {backlogItems.map(row)}
        </tbody>
      </table>
    </div>
  )
}

function TimesheetTable() {
  const total = timesheetRows.reduce((sum, r) => sum + r.hours, 0)
  return (
    <div className="table-responsive">
      <table className="tbl">
        <thead>
          <tr><th>Task</th><th>Member</th><th>Date</th><th>Progress</th><th>Logged</th></tr>
        </thead>
        <tbody>
          {timesheetRows.map((r) => (
            <tr key={r.task}>
              <td className="t">{r.task}</td>
              <td>{r.member}</td>
              <td>{r.date}</td>
              <td><span className="ts-bar"><i style={{ width: `${r.progress}%` }} /></span></td>
              <td className="hours">{r.hours.toFixed(1)}h</td>
            </tr>
          ))}
          <tr>
            <td colSpan={4} className="text-end fw-bold">Total</td>
            <td className="hours">{total.toFixed(1)}h</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export function ProductShowcase() {
  const [tabId, setTabId] = useState<ShowcaseTabId>('board')
  const tab = showcaseTabs.find((t) => t.id === tabId)!

  return (
    <section className="block showcase" id="product">
      <Container>
        <div className="text-center center reveal">
          <div className="kicker">Product</div>
          <h2 className="sec-title">One workspace, every view you need</h2>
          <p className="sec-sub mt-3">Switch between the board, backlog and timesheet without losing context.</p>
          <div className="tabs-pill mt-4" role="tablist" aria-label="Product views">
            {showcaseTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={t.id === tabId}
                className={t.id === tabId ? 'active' : ''}
                onClick={() => setTabId(t.id)}
              >
                <i className={`bi bi-${t.icon}`} />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="stage reveal">
          <div className="stage-bar">
            <i style={{ background: '#ff5f57' }} />
            <i style={{ background: '#febc2e' }} />
            <i style={{ background: '#28c840' }} />
            <div className="url"><i className="bi bi-lock-fill me-1" />app.flowtick.com</div>
          </div>
          <div className="pane active" key={tab.id}>
            <Row className="g-4 align-items-center">
              <Col lg={4} className="pane-copy">
                <h4>{tab.heading}</h4>
                <p>{tab.text}</p>
                <ul>
                  {tab.bullets.map((b) => (
                    <li key={b}><i className="bi bi-check-circle-fill" />{b}</li>
                  ))}
                </ul>
              </Col>
              <Col lg={8}>
                <ShotSlot name={tab.id}>
                  {tab.id === 'board' && (
                    <Kanban columns={showcaseColumns} style={{ gridTemplateColumns: 'repeat(4,1fr)', padding: 0 }} />
                  )}
                  {tab.id === 'backlog' && <BacklogTable />}
                  {tab.id === 'timesheet' && <TimesheetTable />}
                </ShotSlot>
              </Col>
            </Row>
          </div>
        </div>
      </Container>
    </section>
  )
}
