import { Chart } from 'react-chartjs-2'
import { cx } from '../../../lib/format'
import { buildChartData, buildChartOptions, chartKindIcon } from '../chartConfig'
import { getSeries, type ChartSpec } from '../dashboardData'

// One small chart on the dashboard (default or saved from the Chart Builder).
export function ChartCard({ spec }: { spec: ChartSpec }) {
  const series = getSeries(spec.source, spec.group)
  const data = buildChartData(spec.kind, series, spec.palette, spec.title)
  const options = buildChartOptions(spec.kind, true)
  const summary = `${spec.title}: ${series.labels.map((l, i) => `${l} ${series.values[i]}`).join(', ')}.`

  return (
    <article className="dash-chcard">
      <div className="dash-chcard__head">
        <div className="min-w-0">
          <h3 className="dash-chcard__title">{spec.title}</h3>
          <div className="dash-chcard__sub">{spec.subtitle}</div>
        </div>
        <span className="dash-chcard__type" aria-hidden="true">
          <i className={cx('bi', chartKindIcon[spec.kind])} />
        </span>
      </div>
      <div className="dash-chcard__canvas">
        <Chart type={spec.kind} data={data} options={options} role="img" aria-label={summary} />
      </div>
    </article>
  )
}
