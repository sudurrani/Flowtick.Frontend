import { Dropdown } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { paths } from '../../routes/paths'
import type { Project } from '../../types/project'
import { useShell } from './shellContext'

interface ProjectMenuProps {
  project: Project
  onNavigate?: () => void
}

// The "..." menu on a sidebar project (legacy handleThreeDots / #ft-ctx).
export function ProjectMenu({ project, onNavigate }: ProjectMenuProps) {
  const { openAddMember, openAddBoard, openDeleteProject } = useShell()
  const isOwner = project.role === 'Owner'

  return (
    // No `align` prop: react-bootstrap only uses its positioning engine (popper) when `align`
    // is unset, and we need popper's fixed strategy so the sidebar's overflow can't clip the menu.
    <Dropdown className="ft-proj__menu">
      <Dropdown.Toggle
        as="button"
        type="button"
        bsPrefix="ft-proj__dots"
        aria-label={`Actions for ${project.name}`}
      >
        <i className="bi bi-three-dots" aria-hidden="true" />
      </Dropdown.Toggle>

      <Dropdown.Menu popperConfig={{ strategy: 'fixed' }}>
        <Dropdown.Item as={Link} to={paths.backlog(project.id)} onClick={onNavigate}>
          <i className="bi bi-list-ul" aria-hidden="true" /> Backlog
        </Dropdown.Item>
        <Dropdown.Item as="button" type="button" onClick={() => openAddMember(project)}>
          <i className="bi bi-person-plus" aria-hidden="true" /> Add member
        </Dropdown.Item>
        <Dropdown.Item as="button" type="button" onClick={() => openAddBoard(project)}>
          <i className="bi bi-kanban" aria-hidden="true" /> Add board
        </Dropdown.Item>
        {isOwner && (
          <>
            <Dropdown.Divider />
            <Dropdown.Item as={Link} to={paths.settings(project.id)} onClick={onNavigate}>
              <i className="bi bi-gear" aria-hidden="true" /> Project settings
            </Dropdown.Item>
            <Dropdown.Item
              as="button"
              type="button"
              className="text-danger"
              onClick={() => openDeleteProject(project)}
            >
              <i className="bi bi-trash3" aria-hidden="true" /> Delete project
            </Dropdown.Item>
          </>
        )}
      </Dropdown.Menu>
    </Dropdown>
  )
}
