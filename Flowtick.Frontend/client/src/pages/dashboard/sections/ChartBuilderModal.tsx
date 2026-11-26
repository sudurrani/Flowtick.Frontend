import { useState } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import { Chart } from 'react-chartjs-2'
import { ModalHeader } from '../../../components/modals/ModalHeader'
import { cx } from '../../../lib/format'
import { buildChartData, buildChartOptions } from '../chartConfig'
import {
  chartGroups,
  chartKinds,
  chartPalettes,
  chartSources,
  getSeries,
  sourceStats,
  type ChartGroup,
  type ChartKind,
  type ChartPalette,
  type ChartSource,
  type ChartSpec,
} from '../dashboardData'

let nextChartId = 1 // ids for charts saved from the builder (design pass only)

interface Props {
  onClose: () => void
  onSave: (spec: ChartSpec) => void
}

// The legacy "Create Chart" modal: pick a chart type, data source, grouping and colours, with a
// live preview. Design only: it uses sample data and saving just adds a card on this page.
// TODO (Step 4): needs backend support to load real data and to store a user's saved charts.
export function ChartBuilderModal({ onClose, onSave }: Props) {
  const [kind, setKind] = useState<ChartKind>('bar')
  const [source, setSource] = useState<ChartSource>('tasks')
  const [group, setGroup] = useState<ChartGroup>('status')
  const [palette, setPalette] = useState<ChartPalette>('teal')
  const [name, setName] = useState('Task Status Overview')
  const [replay, setReplay] = useState(0)

  const title = name.trim() || 'My Chart'
  const sourceMeta = chartSources.find((s) => s.id === source)!
  const groupMeta = chartGroups.find((g) => g.id === group)!
  const groupApplies = source === 'tasks'
  const subtitle = groupApplies
    ? `${sourceMeta.label} · ${groupMeta.label.toLowerCase()} · all projects`
    : `${sourceMeta.label} · all projects`

  const series = getSeries(source, group)
  const data = buildChartData(kind, series, palette, title)
  const options = buildChartOptions(kind, false)
  const colors = chartPalettes[palette].colors
  const legendColor = (i: number) =>
    kind === 'pie' || kind === 'doughnut' || kind === 'polarArea' || palette === 'multi' ? colors[i % colors.length] : colors[0]

  function save() {
    onSave({
      id: `chart-saved-${nextChartId++}`,
      title,
      subtitle: `${sourceMeta.label} · ${kind === 'doughnut' ? 'Donut' : kind === 'polarArea' ? 'Polar' : kind[0].toUpperCase() + kind.slice(1)}`,
      kind,
      source,
      group,
      palette,
    })
  }

  return (
    <Modal show onHide={onClose} centered className="ft-modal ft-modal--builder">
      <ModalHeader icon="bi-pie-chart-fill" title="Create chart" subtitle="Build a custom chart from your project data" />

      <Modal.Body>
        <div className="dash-cb">
          <div className="dash-cb__options">
            <div className="dash-cb__sec">
              <div className="dash-cb__label" id="cb-kind-label">
                Chart type
              </div>
              <div className="dash-cb__kinds" role="radiogroup" aria-labelledby="cb-kind-label">
                {chartKinds.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    role="radio"
                    aria-checked={kind === k.id}
                    className={cx('dash-cb__kind', kind === k.id && 'is-on')}
                    onClick={() => setKind(k.id)}
                  >
                    <i className={cx('bi', k.icon)} aria-hidden="true" />
                    <span>{k.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="dash-cb__sec">
              <div className="dash-cb__label" id="cb-source-label">
                Data source
              </div>
              <div role="radiogroup" aria-labelledby="cb-source-label">
                {chartSources.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={source === s.id}
                    className={cx('dash-cb__source', source === s.id && 'is-on')}
                    onClick={() => setSource(s.id)}
                  >
                    <span className="dash-cb__dot" style={{ background: s.color }} aria-hidden="true" />
                    <span className="min-w-0 flex-grow-1">
                      <span className="dash-cb__source-name">{s.label}</span>
                      <span className="dash-cb__source-meta">{s.meta}</span>
                    </span>
                    {source === s.id && <i className="bi bi-check2" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="dash-cb__sec">
              <div className="dash-cb__label" id="cb-group-label">
                Group by
              </div>
              <div className="dash-cb__chips" role="radiogroup" aria-labelledby="cb-group-label">
                {chartGroups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    role="radio"
                    aria-checked={group === g.id}
                    aria-disabled={!groupApplies}
                    title={groupApplies ? undefined : 'Grouping applies to the Tasks source'}
                    className={cx('dash-cb__chip', group === g.id && 'is-on', !groupApplies && 'is-disabled')}
                    onClick={() => groupApplies && setGroup(g.id)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              {!groupApplies && <div className="dash-cb__hint">Grouping applies to the Tasks source.</div>}
            </div>

            <div className="dash-cb__sec">
              <div className="dash-cb__label" id="cb-palette-label">
                Color theme
              </div>
              <div className="dash-cb__colors" role="radiogroup" aria-labelledby="cb-palette-label">
                {(Object.keys(chartPalettes) as ChartPalette[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={palette === p}
                    aria-label={chartPalettes[p].name}
                    title={chartPalettes[p].name}
                    className={cx('dash-cb__color', palette === p && 'is-on')}
                    style={{ background: chartPalettes[p].swatch }}
                    onClick={() => setPalette(p)}
                  />
                ))}
              </div>
            </div>

            <div className="dash-cb__sec">
              <label className="dash-cb__label" htmlFor="cb-name">
                Chart name
              </label>
              <Form.Control
                id="cb-name"
                size="sm"
                value={name}
                maxLength={40}
                placeholder="Name your chart…"
                autoComplete="off"
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="dash-cb__preview">
            <div className="dash-cb__preview-top">
              <div className="dash-cb__preview-label">
                Preview <span className="dash-cb__live">Live</span>
              </div>
              <div className="dash-cb__actions">
                <Button variant="outline-secondary" size="sm" onClick={() => setReplay((n) => n + 1)}>
                  <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
                  Refresh
                </Button>
                <Button variant="primary" size="sm" onClick={save}>
                  <i className="bi bi-cloud-arrow-up me-1" aria-hidden="true" />
                  Save
                </Button>
              </div>
            </div>

            <div className="dash-cb__preview-body">
              <div className="dash-cb__stats">
                {sourceStats[source].map((s) => (
                  <div key={s.label} className="dash-cb__stat">
                    <div className="dash-cb__stat-value">{s.value}</div>
                    <div className="dash-cb__stat-label">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="dash-cb__card">
                <div className="dash-cb__card-title">{title}</div>
                <div className="dash-cb__card-sub">{subtitle}</div>
                <div className="dash-cb__canvas">
                  <Chart
                    key={replay}
                    type={kind}
                    data={data}
                    options={options}
                    role="img"
                    aria-label={`${title}: ${series.labels.map((l, i) => `${l} ${series.values[i]}`).join(', ')}.`}
                  />
                </div>
                <ul className="dash-cb__legend">
                  {series.labels.map((label, i) => (
                    <li key={label}>
                      <span style={{ background: legendColor(i) }} aria-hidden="true" />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  )
}
