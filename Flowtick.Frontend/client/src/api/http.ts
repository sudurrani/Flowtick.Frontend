import type { AxiosRequestConfig } from 'axios'
import { api } from '../lib/api'

// The gateway wraps most bodies as { data: ... }; the legacy apiRequest unwrapped them with
// `data?.data ?? data`. Every call in src/api goes through these helpers so that happens once.
function unwrap<T>(body: unknown): T {
  if (typeof body === 'object' && body !== null && 'data' in body) {
    const inner = (body as { data: unknown }).data
    if (inner !== undefined && inner !== null) return inner as T
  }
  return body as T
}

export async function apiGet<T>(url: string, params?: Record<string, unknown>, config?: AxiosRequestConfig): Promise<T> {
  const res = await api.get<unknown>(url, { ...config, params })
  return unwrap<T>(res.data)
}

export async function apiPost<T = void>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const res = await api.post<unknown>(url, body, config)
  return unwrap<T>(res.data)
}

export async function apiPut<T = void>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const res = await api.put<unknown>(url, body, config)
  return unwrap<T>(res.data)
}

export async function apiPatch<T = void>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const res = await api.patch<unknown>(url, body, config)
  return unwrap<T>(res.data)
}

export async function apiDelete<T = void>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await api.delete<unknown>(url, config)
  return unwrap<T>(res.data)
}
