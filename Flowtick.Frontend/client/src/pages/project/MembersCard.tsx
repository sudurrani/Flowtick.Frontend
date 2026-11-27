import { roleMeta } from '../../components/modals/roleMeta'
import { useShell } from '../../components/shell/shellContext'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { ErrorPanel, LoadingPanel } from '../../components/ui/StatePanel'
import { useProjectMembers, useProjectRoles } from '../../hooks/queries'
import type { Project } from '../../types/project'

interface Props {
  project: Project
  canManage: boolean
  onChanged: (message: string) => void
}

// Replaces the "Permissions" screen: roles are per project, so they are listed here.
// GET flowtick/project/{id}/members and GET flowtick/project/roles. The gateway has no endpoint to change a
// member's role or remove a member (none in the legacy app either), so those are shown as "Soon".
// Add member invites by email (POST flowtick/project/member/invite).
export function MembersCard({ project, canManage }: Props) {
  const { user, openAddMember } = useShell()
  const members = useProjectMembers(project.id)
  const roles = useProjectRoles()
  const list = members.data ?? []

  return (
    <Card
      id="ps-members"
      title={
        <>
          Members and roles <span className="ui-count">{members.isSuccess ? list.length : '…'}</span>
        </>
      }
      actions={
        canManage && (
          <button type="button" className="ui-action" onClick={() => openAddMember(project)}>
            <i className="bi bi-person-plus" aria-hidden="true" /> Add member
          </button>
        )
      }
    >
      <ul className="ps-roles" aria-label="Roles">
        {(roles.data ?? []).map((r) => (
          <li key={r.id}>
            <i className={`bi ${roleMeta[r.name].icon}`} style={{ color: roleMeta[r.name].color }} aria-hidden="true" />
            <strong>{r.name}</strong> {roleMeta[r.name].description}
          </li>
        ))}
      </ul>

      {canManage && (
        <p className="ps-muted">
          Changing a member&rsquo;s role or removing a member is <span className="ft-soon">Soon</span>: the server does not support it yet.
        </p>
      )}

      {members.isPending ? (
        <LoadingPanel label="Loading members…" />
      ) : members.isError ? (
        <ErrorPanel error={members.error} onRetry={() => void members.refetch()} />
      ) : (
        <div className="ps-wrap">
          <table className="ui-table ps-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {list.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="ps-person">
                      <Avatar name={m.name} color={m.colorCode || undefined} size={28} />
                      <div className="ps-person__text">
                        <div className="ps-person__name">
                          {m.name}
                          {m.id === user.id && <span className="ps-you">You</span>}
                        </div>
                        <div className="ps-person__email">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="ps-roletag">
                      <i className={`bi ${roleMeta[m.role].icon}`} style={{ color: roleMeta[m.role].color }} aria-hidden="true" /> {m.role}
                      {m.pending && <span className="ps-muted"> · invited</span>}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
