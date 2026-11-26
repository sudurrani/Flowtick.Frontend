import { useState } from 'react'
import { AppToast } from '../../../components/ui/AppToast'
import { Card } from '../../../components/ui/Card'
import { InertLink } from '../../../components/ui/InertLink'
import { defaultCharts, type ChartSpec } from '../dashboardData'
import { ChartBuilderModal } from './ChartBuilderModal'
import { ChartCard } from './ChartCard'

export function MyCharts() {
  // Local state for the design pass: saved charts live only until the page is reloaded.
  const [charts, setCharts] = useState<ChartSpec[]>(defaultCharts)
  const [builderOpen, setBuilderOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  function onSave(spec: ChartSpec) {
    setCharts((prev) => [...prev, spec])
    setBuilderOpen(false)
    setToast(`"${spec.title}" saved to dashboard!`)
  }

  return (
    <Card
      id="dash-charts"
      title="My charts"
      actions={
        <>
          {/* TODO: "Manage" needs saved charts to exist on the backend first. */}
          <InertLink>Manage</InertLink>
          <button type="button" className="ui-action" onClick={() => setBuilderOpen(true)}>
            <i className="bi bi-plus-lg" aria-hidden="true" />
            Add chart
          </button>
        </>
      }
    >

      {charts.length === 0 ? (
        <button type="button" className="dash-cta" onClick={() => setBuilderOpen(true)}>
          <i className="bi bi-pie-chart-fill" aria-hidden="true" />
          <span className="dash-cta__title">Create your first chart</span>
          <span className="dash-cta__desc">Visualize your project data: pie, donut, bar, line, radar and more</span>
        </button>
      ) : (
        <div className="dash-charts">
          {charts.map((spec) => (
            <ChartCard key={spec.id} spec={spec} />
          ))}
        </div>
      )}

      {builderOpen && <ChartBuilderModal onClose={() => setBuilderOpen(false)} onSave={onSave} />}

      <AppToast message={toast} onClose={() => setToast(null)} />
    </Card>
  )
}
