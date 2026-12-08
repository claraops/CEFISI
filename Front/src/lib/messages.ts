import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

export type MessageStatus = 'NEW' | 'READ' | 'ARCHIVED'

export type ApiMessage = {
  id: number
  name: string
  email: string
  phone: string | null
  subject: string
  message: string
  sentAt: string
  status: MessageStatus
  handledAt: string | null
}

export type MessagePage = {
  content: ApiMessage[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  unread: number
}

export const messageStatusLabels: Record<MessageStatus, string> = {
  NEW: 'Nouveau',
  READ: 'Lu',
  ARCHIVED: 'Archivé',
}

export const messagesApi = {
  list: (status: MessageStatus | null, q: string, page: number) => {
    const params = new URLSearchParams({ page: String(page), size: '20' })
    if (status) params.set('status', status)
    if (q.trim()) params.set('q', q.trim())
    return api.get<MessagePage>(`/admin/contact-messages?${params}`)
  },
  setStatus: (id: number, status: MessageStatus) =>
    api.patch<ApiMessage>(`/admin/contact-messages/${id}`, { status }),
  remove: (id: number) => api.delete(`/admin/contact-messages/${id}`),
  unread: () => api.get<{ unread: number }>('/admin/contact-messages/unread-count'),
}

export const UNREAD_CHANGED_EVENT = 'cefisi:messages-changed'

/** Nombre de messages non lus pour le badge ; se rafraîchit à chaque changement de statut. */
export function useUnreadCount(enabled: boolean, routeKey: string): number {
  const [unread, setUnread] = useState(0)
  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const load = () =>
      messagesApi.unread().then(
        (r) => !cancelled && setUnread(r.unread),
        () => undefined,
      )
    load()
    window.addEventListener(UNREAD_CHANGED_EVENT, load)
    return () => {
      cancelled = true
      window.removeEventListener(UNREAD_CHANGED_EVENT, load)
    }
  }, [enabled, routeKey])
  return enabled ? unread : 0
}
