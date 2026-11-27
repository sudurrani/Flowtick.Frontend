import { apiGet, apiPut } from './http'

// The signed-in person's profile. GET checked live 2026-11-27: { data: { id, fullName, colorCode, email } }.
// PUT follows the legacy User/Profile page (204 on success); not tested live because it changes data.

export interface Profile {
  id: number
  fullName: string
  colorCode: string
  email: string
}

export async function getProfile(): Promise<Profile> {
  const p = await apiGet<Partial<Profile>>('flowtick/user/profile')
  return { id: p.id ?? 0, fullName: (p.fullName ?? '').trim(), colorCode: p.colorCode ?? '', email: p.email ?? '' }
}

export function updateProfile(userId: number, input: { fullName: string; colorCode: string }): Promise<void> {
  return apiPut<void>(`flowtick/user/profile/${userId}`, input)
}
