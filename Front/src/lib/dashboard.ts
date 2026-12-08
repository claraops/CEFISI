import { api } from '@/lib/api'
import type { ApiNextSession } from '@/lib/home'
import type { AuditEntry } from '@/lib/audit'
import { useAsync } from '@/lib/useAsync'

/** Forme de GET /api/admin/dashboard (F15). */
export type ApiDashboard = {
  activeUsers: number
  blockedUsers: number
  unreadMessages: number
  documents: number
  publishedDocuments: number
  upcomingSessions: ApiNextSession[]
  recentActivity: AuditEntry[]
}

export function useDashboard() {
  return useAsync(() => api.get<ApiDashboard>('/admin/dashboard'))
}
