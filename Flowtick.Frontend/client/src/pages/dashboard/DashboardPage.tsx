import './dashboard.css'
import { ActiveSprints } from './sections/ActiveSprints'
import { HeroBanner } from './sections/HeroBanner'
import { MetricCards } from './sections/MetricCards'
import { MyProjects } from './sections/MyProjects'
import { NeedsAttention } from './sections/NeedsAttention'
import { TasksToday } from './sections/TasksToday'
import { WhatsNext } from './sections/WhatsNext'
import { useMyWork } from './useDashboardData'

// Replaces Dashboard/Main. Order is "what needs me first": welcome, flagged work, current and next work, then the
// numbers, projects and sprints. Data: the signed-in person's tasks (GET flowtick/tasks), their projects
// (projects/me) and the sprints of Scrum projects. Task analytics, recent activity, saved charts and the date-range
// filter were designed in Step 3 but have no endpoint, so they are not shown (README, "Future"; files in 3bbb773).
export default function DashboardPage() {
  const work = useMyWork()

  return (
    <div className="dash">
      <HeroBanner work={work} />
      <NeedsAttention work={work} />
      <div className="dash-grid dash-grid--even">
        <TasksToday work={work} />
        <WhatsNext work={work} />
      </div>

      <MetricCards work={work} />
      <div className="dash-grid dash-grid--wide-left">
        <MyProjects projectId="all" />
        <ActiveSprints />
      </div>
    </div>
  )
}
