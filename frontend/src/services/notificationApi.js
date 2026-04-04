import { apiFetch } from './apiClient.js'

/**
 * @param {number} [limit]
 */
export async function listNotifications(limit = 30) {
  const q = new URLSearchParams()
  q.set('limit', String(limit))
  return apiFetch(`/api/notifications?${q.toString()}`)
}

export async function markAllNotificationsRead() {
  return apiFetch('/api/notifications/read-all', {
    method: 'PATCH',
    body: {},
  })
}

/**
 * @param {string} id
 */
export async function markNotificationRead(id) {
  return apiFetch(`/api/notifications/${encodeURIComponent(id)}/read`, {
    method: 'PATCH',
    body: {},
  })
}
