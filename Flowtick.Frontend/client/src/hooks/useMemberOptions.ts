import { useMemo } from 'react'
import { useProjectMembers } from './queries'

export interface MemberOption {
  id: number
  name: string
  colorCode: string
}

/** A project's members as the pickers and avatars need them (GET flowtick/project/{id}/members). */
export function useMemberOptions(projectId: number): MemberOption[] {
  const members = useProjectMembers(projectId)
  return useMemo(() => (members.data ?? []).map((m) => ({ id: m.id, name: m.name, colorCode: m.colorCode })), [members.data])
}
