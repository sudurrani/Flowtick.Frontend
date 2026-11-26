import { useShell } from '../shell/shellContext'

// A project's short key in monospace with its colour dot (ERP, LMS, ...).
// The colour comes from the project list, so it always matches the sidebar.
export function ProjectKey({ projectKey }: { projectKey: string }) {
  const { projects } = useShell()
  const project = projects.find((p) => p.key === projectKey)
  return (
    <span className="ui-key">
      <span className="ui-key__dot" style={{ background: project?.color ?? '#94a3b8' }} aria-hidden="true" />
      {projectKey}
    </span>
  )
}
