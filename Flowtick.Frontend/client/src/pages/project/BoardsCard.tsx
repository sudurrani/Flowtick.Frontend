import { useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useShell } from '../../components/shell/shellContext'
import { Card } from '../../components/ui/Card'
import { cx } from '../../lib/format'
import { paths } from '../../routes/paths'
import type { Board, Project } from '../../types/project'

const typeMeta = {
  scrum: { icon: 'bi-kanban', label: 'Scrum', note: 'Sprints and backlog' },
  kanban: { icon: 'bi-layout-three-columns', label: 'Kanban', note: 'Continuous flow' },
}

interface Props {
  project: Project
  canManage: boolean
  onChanged: (message: string) => void
}

// Boards of the project: rename, delete, or add one (the existing Add board dialog).
export function BoardsCard({ project, canManage, onChanged }: Props) {
  const { openAddBoard } = useShell()
  // TODO (Step 4): rename and delete call the boards API; Add board refreshes the list.
  const [boards, setBoards] = useState<Board[]>(project.boards)
  const [editId, setEditId] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [confirmId, setConfirmId] = useState<number | null>(null)

  function startEdit(b: Board) {
    setEditId(b.id)
    setDraft(b.name)
    setConfirmId(null)
  }

  function commit(b: Board) {
    const name = draft.trim()
    setEditId(null)
    if (name === '' || name === b.name) return
    setBoards((list) => list.map((x) => (x.id === b.id ? { ...x, name } : x)))
    onChanged('Board renamed')
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>, b: Board) {
    if (e.key === 'Enter') commit(b)
    else if (e.key === 'Escape') setEditId(null)
  }

  function remove(b: Board) {
    setBoards((list) => list.filter((x) => x.id !== b.id))
    setConfirmId(null)
    onChanged(`${b.name} deleted`)
  }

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
                  {editId === b.id ? (
                    <input className="form-control ps-board__input" value={draft} maxLength={60} autoFocus aria-label="Board name" onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => onKey(e, b)} onBlur={() => commit(b)} />
                  ) : (
                    <Link to={paths.board(project.id, b.id)} className="ps-board__name">
                      {b.name}
                    </Link>
                  )}
                  <div className="ps-board__type">
                    {meta.label} · {meta.note}
                  </div>
                </div>
                {canManage &&
                  (confirmId === b.id ? (
                    <span className="ps-confirm">
                      Delete with its tasks?
                      <button type="button" className="ps-linkbtn is-danger" onClick={() => remove(b)}>
                        Delete
                      </button>
                      <button type="button" className="ps-linkbtn" onClick={() => setConfirmId(null)}>
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <span className="ps-board__tools">
                      <button type="button" className="ps-iconbtn" aria-label={`Rename ${b.name}`} title="Rename" onClick={() => startEdit(b)}>
                        <i className="bi bi-pencil" aria-hidden="true" />
                      </button>
                      <button type="button" className="ps-iconbtn is-danger" aria-label={`Delete ${b.name}`} title="Delete board" onClick={() => setConfirmId(b.id)}>
                        <i className="bi bi-trash3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
