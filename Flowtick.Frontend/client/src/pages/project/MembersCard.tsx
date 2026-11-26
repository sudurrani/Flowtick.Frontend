import { useState } from 'react'
import { roleMeta } from '../../components/modals/roleMeta'
import { useShell } from '../../components/shell/shellContext'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { SearchSelect, type SearchSelectOption } from '../../components/ui/SearchSelect'
import { getMockMembers, mockRoles } from '../../lib/mockShell'
import type { Project, ProjectMember, RoleName } from '../../types/project'

// The Owner role is not offered here: there is one owner, and handing the project over is a
// separate action (not designed yet).
const roleOptions: SearchSelectOption[] = mockRoles
  .filter((r) => r.name !== 'Owner')
  .map((r) => ({ value: r.name, label: r.name, icon: roleMeta[r.name].icon, iconColor: roleMeta[r.name].color }))

interface Props {
  project: Project
  canManage: boolean
  onChanged: (message: string) => void
}

// Replaces the "Permissions" screen: roles are per project, so they are managed here.
export function MembersCard({ project, canManage, onChanged }: Props) {
  const { user, openAddMember } = useShell()
  // TODO (Step 4): GET flowtick/project/{id}/members; role change and remove call the API.
  const [members, setMembers] = useState<ProjectMember[]>(() => getMockMembers(project.id))
  const [confirmId, setConfirmId] = useState<number | null>(null)

  function changeRole(m: ProjectMember, role: string) {
    setMembers((list) => list.map((x) => (x.id === m.id ? { ...x, role: role as RoleName } : x)))
    onChanged(`${m.name} is now ${role}`)
  }

  function remove(m: ProjectMember) {
    setMembers((list) => list.filter((x) => x.id !== m.id))
    setConfirmId(null)
    onChanged(`${m.name} removed from ${project.name}`)
  }

  return (
    <Card
      id="ps-members"
      title={
        <>
          Members and roles <span className="ui-count">{members.length}</span>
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
        {mockRoles.map((r) => (
          <li key={r.id}>
            <i className={`bi ${roleMeta[r.name].icon}`} style={{ color: roleMeta[r.name].color }} aria-hidden="true" />
            <strong>{r.name}</strong> {roleMeta[r.name].description}
          </li>
        ))}
      </ul>

      <div className="ps-wrap">
        <table className="ui-table ps-table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Role</th>
              {canManage && (
                <th className="ps-actioncol">
                  <span className="visually-hidden">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const isOwner = m.role === 'Owner'
              const isMe = m.id === user.id
              return (
                <tr key={m.id}>
                  <td>
                    <div className="ps-person">
                      <Avatar name={m.name} color={m.colorCode} size={28} />
                      <div className="ps-person__text">
                        <div className="ps-person__name">
                          {m.name}
                          {isMe && <span className="ps-you">You</span>}
                        </div>
                        <div className="ps-person__email">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {isOwner || !canManage ? (
                      <span className="ps-roletag">
                        <i className={`bi ${roleMeta[m.role].icon}`} style={{ color: roleMeta[m.role].color }} aria-hidden="true" /> {m.role}
                      </span>
                    ) : (
                      <SearchSelect options={roleOptions} value={m.role} onChange={(v) => changeRole(m, v)} placeholder="Role" label={`Role of ${m.name}`} searchable={false} />
                    )}
                  </td>
                  {canManage && (
                    <td className="ps-actioncol">
                      {isOwner || isMe ? null : confirmId === m.id ? (
                        <span className="ps-confirm">
                          Remove?
                          <button type="button" className="ps-linkbtn is-danger" onClick={() => remove(m)}>
                            Remove
                          </button>
                          <button type="button" className="ps-linkbtn" onClick={() => setConfirmId(null)}>
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button type="button" className="ps-iconbtn" aria-label={`Remove ${m.name}`} title="Remove from project" onClick={() => setConfirmId(m.id)}>
                          <i className="bi bi-person-dash" aria-hidden="true" />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
