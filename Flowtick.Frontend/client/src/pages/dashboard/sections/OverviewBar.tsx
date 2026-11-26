import { useShell } from '../../../components/shell/shellContext'
import { SearchSelect } from '../../../components/ui/SearchSelect'
import { defaultFilters, rangeOptions, type DashboardFilters, type DateRange } from '../dashboardData'

interface OverviewBarProps {
  filters: DashboardFilters
  onChange: (next: DashboardFilters) => void
}

// Scope for the numbers, projects and charts below it. Design only: the project filter narrows
// the project cards and the range updates the "vs previous N days" captions; the sample numbers
// themselves do not change. TODO (Step 4): pass these filters to the stats/analytics endpoints.
export function OverviewBar({ filters, onChange }: OverviewBarProps) {
  const { projects } = useShell()
  const range = rangeOptions.find((r) => r.id === filters.range) ?? rangeOptions[1]
  const project = projects.find((p) => p.id === filters.projectId)
  const changed = filters.projectId !== defaultFilters.projectId || filters.range !== defaultFilters.range

  return (
    <div className="dash-bar" role="group" aria-label="Overview filters">
      <div className="dash-bar__title">
        <h2 className="dash-bar__heading">Overview</h2>
        <span className="dash-bar__scope">
          {project ? project.name : 'All projects'} · {range.label}
        </span>
      </div>

      <div className="dash-bar__filters">
        <SearchSelect
          className="dash-filter"
          options={[{ value: 'all', label: 'All projects', icon: 'bi-folder2' }, ...projects.map((p) => ({ value: String(p.id), label: p.name, icon: 'bi-folder2', iconColor: p.color }))]}
          value={String(filters.projectId)}
          onChange={(v) => onChange({ ...filters, projectId: v === 'all' ? 'all' : Number(v) })}
          placeholder="All projects"
          label="Project"
          searchPlaceholder="Search projects…"
        />

        <SearchSelect
          className="dash-filter"
          options={rangeOptions.map((r) => ({ value: r.id, label: r.label, icon: 'bi-calendar3' }))}
          value={filters.range}
          onChange={(v) => onChange({ ...filters, range: v as DateRange })}
          placeholder="Date range"
          label="Date range"
          searchable={false}
        />

        {changed && (
          <button type="button" className="dash-bar__reset" onClick={() => onChange(defaultFilters)}>
            Reset
          </button>
        )}
      </div>
    </div>
  )
}
