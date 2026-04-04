import { apiFetch } from './apiClient.js'

/**
 * @param {{ page?: number, limit?: number, status?: string }} [query]
 */
export async function listTransactions(query = {}) {
  const q = new URLSearchParams()
  if (query.page != null) q.set('page', String(query.page))
  if (query.limit != null) q.set('limit', String(query.limit))
  if (query.status && query.status !== 'all') q.set('status', query.status)
  const suffix = q.toString() ? `?${q.toString()}` : ''
  return apiFetch(`/api/transactions${suffix}`)
}

/**
 * @param {Record<string, unknown>} body
 */
export async function createTransaction(body) {
  return apiFetch('/api/transactions', {
    method: 'POST',
    body,
  })
}
