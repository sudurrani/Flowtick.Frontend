import { useState, type FormEvent } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createProject, updateProject, type ProjectDetails } from '../../api/projects'
import { queryKeys, useProjectDetails } from '../../hooks/queries'
import { parseApiError } from '../../lib/apiError'
import { cx } from '../../lib/format'
import type { Project } from '../../types/project'
import { useShell } from '../shell/shellContext'
import { ErrorPanel, LoadingPanel } from '../ui/StatePanel'
import { useToast } from '../ui/toastContext'
import { SearchSelect, type SearchSelectOption } from '../ui/SearchSelect'
import { ModalHeader } from './ModalHeader'

const COLORS = [
  { value: '#0f766e', name: 'Teal' },
  { value: '#6366f1', name: 'Indigo' },
  { value: '#f59e0b', name: 'Amber' },
  { value: '#ef4444', name: 'Red' },
  { value: '#10b981', name: 'Green' },
  { value: '#8b5cf6', name: 'Purple' },
  { value: '#ec4899', name: 'Pink' },
  { value: '#0ea5e9', name: 'Sky' },
]

const CATEGORIES = ['Software development', 'Design', 'Marketing', 'Operations', 'Other']
const categoryOptions: SearchSelectOption[] = [{ value: '', label: 'No category', icon: 'bi-dash-circle' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]

/** "Fophex ERP Rollout" -> "FER" (first letter of each word, max 5). */
function keyFromName(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 5)
}

interface Props {
  /** Present when editing; absent when creating. */
  project?: Project
  onClose: () => void
}

// Editing loads GET flowtick/projects/{id} first: the project list has no category or end date.
export function ProjectModal({ project, onClose }: Props) {
  const details = useProjectDetails(project?.id ?? 0)
  if (project && !details.isSuccess) {
    return (
      <Modal show onHide={onClose} centered className="ft-modal">
        <ModalHeader icon="bi-folder-plus" title="Update project" subtitle={`Edit settings for ${project.name}`} />
        <Modal.Body>{details.isError ? <ErrorPanel error={details.error} onRetry={() => void details.refetch()} /> : <LoadingPanel />}</Modal.Body>
      </Modal>
    )
  }
  return <ProjectForm project={project} details={details.data} onClose={onClose} />
}

function ProjectForm({ project, details, onClose }: Props & { details?: ProjectDetails }) {
  const isEdit = !!project
  const [name, setName] = useState(details?.name ?? project?.name ?? '')
  const [key, setKey] = useState(details?.key ?? project?.key ?? '')
  // Auto-fill the key from the name until the user edits the key themselves.
  const [keyTouched, setKeyTouched] = useState(isEdit)
  const [category, setCategory] = useState(details?.category ?? '')
  const [description, setDescription] = useState(details?.description ?? project?.description ?? '')
  const [color, setColor] = useState(details?.color ?? project?.color ?? COLORS[0].value)
  const [endDate, setEndDate] = useState(details?.endDate ?? '')
  const [submitted, setSubmitted] = useState(false)
  const { reloadProjects } = useShell()
  const queryClient = useQueryClient()
  const toast = useToast()

  const nameError = submitted && name.trim() === ''
  const keyError = submitted && key.trim() === ''

  const save = useMutation({
    mutationFn: () => {
      const input = { name: name.trim(), key: key.trim(), description: description.trim(), color, category, endDate: endDate || null }
      return project ? updateProject(project.id, input) : createProject(input)
    },
    onSuccess: () => {
      reloadProjects()
      if (project) void queryClient.invalidateQueries({ queryKey: queryKeys.project(project.id) })
      toast.success(project ? 'Project updated' : `Project "${name.trim()}" created`)
      onClose()
    },
  })

  function onNameChange(value: string) {
    setName(value)
    if (!keyTouched) setKey(keyFromName(value))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (name.trim() === '' || key.trim() === '' || save.isPending) return
    save.mutate()
  }

  return (
    <Modal show onHide={onClose} centered className="ft-modal">
      <form onSubmit={onSubmit} noValidate>
        <ModalHeader
          icon="bi-folder-plus"
          title={isEdit ? 'Update project' : 'Create project'}
          subtitle={isEdit ? `Edit settings for ${project.name}` : 'Set up a new workspace for your team'}
        />

        <Modal.Body>
          <div className="ft-field">
            <label className="ft-label" htmlFor="ft-project-name">
              Project name <span className="ft-req">*</span>
            </label>
            <Form.Control
              id="ft-project-name"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="e.g. Fophex-ERP, Marketing Q3"
              autoComplete="off"
              autoFocus
              isInvalid={nameError}
            />
            {nameError && (
              <div className="ft-error" role="alert">
                <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> Project name is required.
              </div>
            )}
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label className="ft-label" htmlFor="ft-project-key">
                Project key <span className="ft-req">*</span>
              </label>
              <Form.Control
                id="ft-project-key"
                className="ft-key-input"
                value={key}
                onChange={(e) => {
                  setKeyTouched(true)
                  setKey(e.target.value.toUpperCase())
                }}
                placeholder="ERP"
                maxLength={6}
                autoComplete="off"
                isInvalid={keyError}
                aria-describedby="ft-project-key-hint"
              />
              {keyError ? (
                <div className="ft-error" role="alert">
                  <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> Project key is required.
                </div>
              ) : (
                <div className="ft-hint" id="ft-project-key-hint">
                  Used in task codes, e.g. {key || 'ERP'}-101
                </div>
              )}
            </div>
            <div className="col-sm-6">
              <label className="ft-label" htmlFor="ft-project-category">
                Category
              </label>
              <SearchSelect
                block
                id="ft-project-category"
                options={categoryOptions}
                value={category === '' ? null : category}
                onChange={setCategory}
                placeholder="Select category"
                label="Category"
                searchable={false}
              />
            </div>
          </div>

          <div className="ft-field">
            <label className="ft-label" htmlFor="ft-project-desc">
              Description <span className="ft-optional">(optional)</span>
            </label>
            <Form.Control
              id="ft-project-desc"
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project about? Goals, scope, team…"
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <div className="ft-label" id="ft-project-color-label">
                Project color
              </div>
              <div className="ft-colors" role="radiogroup" aria-labelledby="ft-project-color-label">
                {COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={color === c.value}
                    aria-label={c.name}
                    title={c.name}
                    className={cx('ft-color', color === c.value && 'is-selected')}
                    style={{ background: c.value }}
                    onClick={() => setColor(c.value)}
                  >
                    {color === c.value && <i className="bi bi-check-lg" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-sm-6">
              <label className="ft-label" htmlFor="ft-project-end">
                Target end date <span className="ft-optional">(optional)</span>
              </label>
              <Form.Control
                id="ft-project-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {!isEdit && (
            <div className="ft-info">
              <i className="bi bi-info-circle-fill" aria-hidden="true" />
              <p>You will be set as owner. Members, boards and sprints can be added after the project is created.</p>
            </div>
          )}
          {save.isError && (
            <div className="ft-error mt-2" role="alert">
              <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> {parseApiError(save.error).message}
            </div>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>
            {save.isPending ? (
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            ) : (
              <i className={cx('bi me-2', isEdit ? 'bi-check-lg' : 'bi-folder-plus')} aria-hidden="true" />
            )}
            {save.isPending ? 'Saving…' : isEdit ? 'Update project' : 'Create project'}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}
