import { apiFetch } from '@/lib/api'
import type { AppNotification, Paginated } from '@/types'

export function listNotifications(page = 1, limit = 20) {
  return apiFetch<Paginated<AppNotification>>(
    `/notifications?page=${page}&limit=${limit}`,
  )
}

export function getUnreadCount() {
  return apiFetch<{ count: number }>('/notifications/unread-count')
}

export function markNotificationAsRead(id: string) {
  return apiFetch<AppNotification>(`/notifications/${id}/read`, {
    method: 'PATCH',
  })
}

export function markAllNotificationsAsRead() {
  return apiFetch<{ updated: number }>('/notifications/read-all', {
    method: 'PATCH',
  })
}