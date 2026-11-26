import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useShell } from '../../components/shell/shellContext'
import { AppToast } from '../../components/ui/AppToast'
import { ProjectTile } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { SearchSelect, type SearchSelectOption } from '../../components/ui/SearchSelect'
import { cx } from '../../lib/format'
import { paths } from '../../routes/paths'
import type { Project } from '../../types/project'
import { BoardsCard } from './BoardsCard'
import { MembersCard } from './MembersCard'
import './project-settings.css'

const COLORS = ['#0f766e', '#6366f1', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899', '#0ea5e9']
const CATEGORIES = ['Software development', 'Design', 'Marketing', 'Operations', 'Other']
const categoryOptions: SearchSelectOption[] = [{ value: '', label: 'No category', icon: 'bi-dash-circle' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]
const MAX_NAME = 80

// Replaces Project/Settings and the old Update project dialog. Design only: every change is kept
// on this page until it is reloaded (the project list is sample data).
export default function ProjectSettingsPage() {
  const { projectId } = useParams()
  const { projects } = useShell()
  const project = projects.find((p) => p.id === Number(projectId))

  if (!project) {
    return (
      <div className="ps">
        <div className="ps-missing">
          <i className="bi bi-folder-x" aria-hidden="true" />
          <p>This project does not exist, or you are not a member of it.</p>
          <Link to={paths.dashboard}>Back to Home</Link>
        </div>
      </div>
    )
  }
  // key: switching project starts from that project's own values
  return <Settings key={project.id} project={project} />
}

function Settings({ project }: { project: Project }) {
  const { openDeleteProject } = useShell()
  const isOwner = project.role === 'Owner'
  const canManage = isOwner || project.role === 'Admin'
  const [toast, setToast] = useState<string | null>(null)

  return (
    <div className="ps">
      <div className="ps-head">
        <ProjectTile name={project.name} color={project.color} size={36} fontSize={16} />
        <div>
          <h1 className="ps-heading">Project settings</h1>
          <div className="ps-sub">
            {project.name} · your role: <strong>{project.role}</strong>
          </div>
        </div>
      </div>

      {!canManage && (
        <div className="ps-note" role="note">
          <i className="bi bi-info-circle" aria-hidden="true" />
          Only owners and admins can change these settings. You can see them but not edit.
        </div>
      )}

      <DetailsCard project={project} canManage={canManage} onSaved={() => setToast('Project details saved')} />
      <MembersCard project={project} canManage={canManage} onChanged={setToast} />
      <BoardsCard project={project} canManage={canManage} onChanged={setToast} />

      <Card id="ps-notify" title="Notifications" actions={<span className="ft-soon">Soon</span>}>
        <p className="ps-muted">Choose which project events (assignments, comments, sprint changes) notify the team, and how. Coming with User Settings.</p>
      </Card>

      {isOwner && (
        <Card id="ps-danger" title="Danger zone" className="ps-danger">
          <div className="ps-danger__row">
            <div>
              <div className="ps-danger__title">Delete this project</div>
              <p className="ps-muted">Permanently removes the project with all its boards, backlog and tasks. This cannot be undone.</p>
            </div>
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => openDeleteProject(project)}>
              <i className="bi bi-trash3" aria-hidden="true" /> Delete project
            </button>
          </div>
        </Card>
      )}

      <AppToast message={toast} onClose={() => setToast(null)} />
    </div>
  )
}

interface DetailsProps {
  project: Project
  canManage: boolean
  onSaved: () => void
}

function DetailsCard({ project, canManage, onSaved }: DetailsProps) {
  const initial = { name: project.name, category: project.category ?? '', description: project.description ?? '', color: project.color, endDate: project.endDate ?? '' }
  const [saved, setSaved] = useState(initial)
  const [form, setForm] = useState(initial)
  const [touched, setTouched] = useState(false)

  const name = form.name.trim()
  const nameError = name === '' ? 'Enter a project name.' : name.length > MAX_NAME ? `Keep it under ${MAX_NAME} characters.` : null
  const dirty = name !== saved.name || form.category !== saved.category || form.description.trim() !== saved.description || form.color !== saved.color || form.endDate !== saved.endDate
  const showError = touched && nameError !== null
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  function submit(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (nameError) return
    // TODO (Step 4): PUT flowtick/projects/{id} with { name, description, color, category, endDate };
    // then refresh the project list so the sidebar and header show the new name and colour.
    const next = { ...form, name, description: form.description.trim() }
    setSaved(next)
    setForm(next)
    onSaved()
  }

  function reset() {
    setForm(saved)
    setTouched(false)
  }

  return (
    <Card id="ps-details" title="Details">
      <form onSubmit={submit} noValidate>
        <fieldset disabled={!canManage} className="ps-fieldset">
          <div className="ps-grid">
            <div className="ps-field">
              <label htmlFor="ps-name">Project name</label>
              <input id="ps-name" className={cx('form-control', showError && 'is-invalid')} value={form.name} maxLength={MAX_NAME + 20} onChange={(e) => set({ name: e.target.value })} onBlur={() => setTouched(true)} autoComplete="off" aria-invalid={showError} aria-describedby={showError ? 'ps-name-error' : undefined} />
              {showError && (
                <p className="ps-error" id="ps-name-error" role="alert">
                  {nameError}
                </p>
              )}
            </div>

            <div className="ps-field">
              <label htmlFor="ps-key">Project key</label>
              <div className="ps-locked">
                <input id="ps-key" className="form-control ps-key" value={project.key} readOnly aria-describedby="ps-key-hint" />
                <i className="bi bi-lock" aria-hidden="true" />
              </div>
              <p className="ps-hint" id="ps-key-hint">Task codes such as {project.key}-101 use it, so it cannot change.</p>
            </div>

            <div className="ps-field">
              <label htmlFor="ps-category">Category</label>
              <SearchSelect block id="ps-category" options={categoryOptions} value={form.category === '' ? null : form.category} onChange={(v) => set({ category: v })} placeholder="Select category" label="Category" searchable={false} disabled={!canManage} />
            </div>

            <div className="ps-field">
              <label htmlFor="ps-end">Target end date <span className="ps-opt">(optional)</span></label>
              <input id="ps-end" type="date" className="form-control" value={form.endDate} onChange={(e) => set({ endDate: e.target.value })} />
            </div>

            <div className="ps-field ps-field--wide">
              <label htmlFor="ps-desc">Description <span className="ps-opt">(optional)</span></label>
              <textarea id="ps-desc" className="form-control" rows={3} value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="What is this project about? Goals, scope, team…" />
            </div>

            <div className="ps-field ps-field--wide">
              <span className="ps-label" id="ps-color-label">Project colour</span>
              <div className="ps-swatches" role="radiogroup" aria-labelledby="ps-color-label">
                {COLORS.map((c) => {
                  const on = form.color === c
                  return (
                    <button key={c} type="button" role="radio" aria-checked={on} aria-label={c} title={c} className={cx('ps-swatch', on && 'is-on')} style={{ background: c }} onClick={() => set({ color: c })}>
                      {on && <i className="bi bi-check-lg" aria-hidden="true" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </fieldset>

        {canManage && (
          <div className="ps-actions">
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={!dirty} onClick={reset}>
              Reset
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={!dirty}>
              <i className="bi bi-floppy" aria-hidden="true" /> Save changes
            </button>
          </div>
        )}
      </form>
    </Card>
  )
}
