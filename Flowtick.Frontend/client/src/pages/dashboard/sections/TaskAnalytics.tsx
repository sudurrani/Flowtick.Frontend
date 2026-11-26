import { useState } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import type { ChartData, ChartOptions } from 'chart.js'
import '../../../lib/chartSetup'
import { Card } from '../../../components/ui/Card'
import { SegTabs } from '../../../components/ui/SegTabs'
import { burndown, completion, velocity } from '../dashboardData'

type AnalyticsTab = 'velocity' | 'completion' | 'burndown'

const tabs: ReadonlyArray<{ id: AnalyticsTab; label: string }> = [
  { id: 'velocity', label: 'Velocity' },
  { id: 'completion', label: 'Completion' },
  { id: 'burndown', label: 'Burndown' },
]

const TEAL = '#0f766e'

function baseOptions(legend: boolean) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: legend, labels: { boxWidth: 10, font: { size: 10 } } } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 } } },
      y: { ticks: { font: { size: 10 } } },
    },
  }
}

const velocityData: ChartData<'bar'> = {
  labels: velocity.labels,
  datasets: [{ label: 'Story points', data: velocity.points, backgroundColor: TEAL, borderRadius: 4 }],
}

const completionData: ChartData<'line'> = {
  labels: completion.labels,
  datasets: [
    { label: '% complete', data: completion.percent, borderColor: TEAL, backgroundColor: 'rgba(15,118,110,0.1)', tension: 0.4, fill: true, pointBackgroundColor: TEAL },
  ],
}

const burndownData: ChartData<'line'> = {
  labels: burndown.labels,
  datasets: [
    { label: 'Ideal', data: burndown.ideal, borderColor: '#cbd5e1', borderDash: [4, 4], tension: 0, pointRadius: 0 },
    { label: 'Actual', data: burndown.actual, borderColor: TEAL, backgroundColor: 'rgba(15,118,110,0.08)', tension: 0.3, fill: true, pointBackgroundColor: TEAL },
  ],
}

const summary: Record<AnalyticsTab, string> = {
  velocity: `Bar chart of story points per sprint: ${velocity.labels.map((l, i) => `${l} ${velocity.points[i]}`).join(', ')}.`,
  completion: `Line chart of percent complete by week: ${completion.labels.map((l, i) => `${l} ${completion.percent[i]}%`).join(', ')}.`,
  burndown: `Line chart comparing ideal and actual remaining work across the sprint, ending at ${burndown.actual[burndown.actual.length - 1]} against an ideal of ${burndown.ideal[burndown.ideal.length - 1]}.`,
}

export function TaskAnalytics() {
  const [tab, setTab] = useState<AnalyticsTab>('velocity')

  return (
    <Card
      id="dash-analytics"
      title="Task analytics"
      actions={<SegTabs tabs={tabs} value={tab} onChange={setTab} label="Analytics view" idPrefix="dash-analytics" />}
    >
      <div className="dash-chart" role="tabpanel" id="dash-analytics-panel" aria-labelledby={`dash-analytics-tab-${tab}`}>
        {tab === 'velocity' && (
          <Bar data={velocityData} options={baseOptions(false) as ChartOptions<'bar'>} role="img" aria-label={summary.velocity} />
        )}
        {tab === 'completion' && (
          <Line data={completionData} options={baseOptions(false) as ChartOptions<'line'>} role="img" aria-label={summary.completion} />
        )}
        {tab === 'burndown' && (
          <Line data={burndownData} options={baseOptions(true) as ChartOptions<'line'>} role="img" aria-label={summary.burndown} />
        )}
      </div>
    </Card>
  )
}
