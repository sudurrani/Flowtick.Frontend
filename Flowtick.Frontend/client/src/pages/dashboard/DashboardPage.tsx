import { useState } from 'react'
import './dashboard.css'
import { defaultFilters, rangeOptions, type DashboardFilters } from './dashboardData'
import { ActiveSprints } from './sections/ActiveSprints'
import { HeroBanner } from './sections/HeroBanner'
import { MetricCards } from './sections/MetricCards'
import { MyCharts } from './sections/MyCharts'
import { MyProjects } from './sections/MyProjects'
import { NeedsAttention } from './sections/NeedsAttention'
import { OverviewBar } from './sections/OverviewBar'
import { RecentActivity } from './sections/RecentActivity'
import { TaskAnalytics } from './sections/TaskAnalytics'
import { TasksToday } from './sections/TasksToday'
import { WhatsNext } from './sections/WhatsNext'

// Replaces Dashboard/Main (via _LandingPagePartialView). Design only: apart from the project
// cards (shared with the sidebar), everything is sample data from dashboardData.ts.
// Order is "what needs me first": welcome, flagged work, today's work, then the Overview
// (filters, numbers, projects, analytics, charts).
export default function DashboardPage() {
  const [filters, setFilters] = useState<DashboardFilters>(defaultFilters)
  const rangeDays = (rangeOptions.find((r) => r.id === filters.range) ?? rangeOptions[1]).days

  return (
    <div className="dash">
      <HeroBanner />
      <NeedsAttention />
      <div className="dash-grid dash-grid--even">
        <TasksToday />
        <WhatsNext />
      </div>

      <OverviewBar filters={filters} onChange={setFilters} />
      <MetricCards rangeDays={rangeDays} />
      <div className="dash-grid dash-grid--wide-left">
        <MyProjects projectId={filters.projectId} />
        <ActiveSprints />
      </div>
      <div className="dash-grid dash-grid--wide-left">
        <TaskAnalytics />
        <RecentActivity />
      </div>
      <MyCharts />
    </div>
  )
}
