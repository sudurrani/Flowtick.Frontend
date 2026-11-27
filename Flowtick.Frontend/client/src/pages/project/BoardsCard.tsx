import { Link } from 'react-router-dom'
import { useShell } from '../../components/shell/shellContext'
import { Card } from '../../components/ui/Card'
import { cx } from '../../lib/format'
import { paths } from '../../routes/paths'
import type { Project } from '../../types/project'

const typeMeta = {
  scrum: { icon: 'bi-kanban', label: 'Scrum', note: 'Sprints and backlog' },
  kanban: { icon: 'bi-layout-three-columns', label: 'Kanban', note: 'Continuous flow' },
}

interface Props {
  project: Project
  canManage: boolean
  onChanged: (message: string) => void
}

// Boards of the project, from GET flowtick/projects/me. Add board uses the existing dialog
// (POST flowtick/project/{id}/boards). The gateway has no endpoint to rename or delete a board, so those are "Soon".
export function BoardsCard({ project, canManage }: Props) {
  const { openAddBoard } = useShell()
  const boards = project.boards

  return (
    <Card
      id="ps-boards"
      title={
        <>
          Boards <span className="ui-count">{boards.length}</span>
        </>
      }
      actions={
        canManage && (
          <button type="button" className="ui-action" onClick={() => openAddBoard(project)}>
            <i className="bi bi-plus-lg" aria-hidden="true" /> Add board
          </button>
        )
      }
    >
      {canManage && (
        <p className="ps-muted">
          Renaming or deleting a board is <span className="ft-soon">Soon</span>: the server does not support it yet.
        </p>
      )}
      {boards.length === 0 ? (
        <p className="ps-muted">This project has no boards yet.</p>
      ) : (
        <ul className="ps-boards">
          {boards.map((b) => {
            const meta = typeMeta[b.type]
            return (
              <li key={b.id} className="ps-board">
                <span className={cx('ps-board__icon', b.type === 'kanban' && 'is-violet')}>
                  <i className={cx('bi', meta.icon)} aria-hidden="true" />
                </span>
                <div className="ps-board__main">
                  <Link to={paths.board(project.id, b.id)} className="ps-board__name">
                    {b.name}
                  </Link>
                  <div className="ps-board__type">
                    {meta.label} · {meta.note}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
