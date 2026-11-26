import { Link } from 'react-router-dom'
import { useShell } from '../../../components/shell/shellContext'
import { AvatarStack, ProjectTile } from '../../../components/ui/Avatar'
import { Card } from '../../../components/ui/Card'
import { InertLink } from '../../../components/ui/InertLink'
import { progressPercent, projectEntryPath } from '../../../lib/projects'

export function MyProjects({ projectId }: { projectId: number | 'all' }) {
  const { projects, openProjectModal } = useShell()
  const visible = projectId === 'all' ? projects : projects.filter((p) => p.id === projectId)

  return (
    <Card id="dash-projects" title="My projects" actions={<InertLink>View all →</InertLink>}>
      {/* TODO: there is no "all projects" page yet. */}
      {visible.length === 0 ? (
        <div className="dash-empty">
          <i className="bi bi-folder-plus" aria-hidden="true" />
          <p>You are not part of any project yet.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openProjectModal()}>
            Create your first project
          </button>
        </div>
      ) : (
        <ul className="dash-projects">
          {visible.map((p) => {
            const pct = progressPercent(p)
            const boardCount = `${p.boards.length} ${p.boards.length === 1 ? 'board' : 'boards'}`
            return (
              <li key={p.id}>
                <Link to={projectEntryPath(p)} className="dash-proj">
                  <div className="dash-proj__top">
                    <ProjectTile name={p.name} color={p.color} size={32} fontSize={13} />
                    <div className="min-w-0">
                      <div className="dash-proj__name">{p.name}</div>
                      <div className="dash-proj__key">
                        {p.key} · {boardCount}
                      </div>
                    </div>
                  </div>
                  <div
                    className="ui-progress"
                    role="progressbar"
                    aria-label={`${p.name} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                  >
                    <div className="ui-progress__bar" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="dash-proj__meta">
                    <AvatarStack
                      people={(p.users ?? []).map((u) => ({ id: u.id, name: u.fullName, color: u.colorCode }))}
                      max={3}
                      size={18}
                    />
                    <span>{pct}%</span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
