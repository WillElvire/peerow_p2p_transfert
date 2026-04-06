/** @typedef {{ status?: number, body?: unknown, message?: string }} ApiErrorShape */

const TOKEN_KEY = 'peerow_token'

export function getApiBase() {
  const raw = import.meta.env.VITE_API_URL
  if (typeof raw === 'string' && raw.trim() === '') {
    return ''
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw.trim().replace(/\/$/, '')
  }
  return import.meta.env.VITE_ENV === 'production' ? 'https://peerowapi.baudry.pro' : 'http://localhost:5000'
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

/**
 * @param {string} path
 * @param {{ method?: string, body?: unknown, skipAuth?: boolean, headers?: Record<string, string> }} [options]
 */
export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, skipAuth = false, headers: extra = {} } = options
  const url = `${getApiBase()}${path.startsWith('/') ? path : `/${path}`}`
  /** @type {Record<string, string>} */
  const headers = { ...extra }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (!skipAuth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  /** @type {unknown} */
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { raw: text }
    }
  }
  if (!res.ok) {
    const msg =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof data.error === 'string'
        ? data.error
        : res.statusText || 'Erreur réseau'
    const err = new Error(msg)
    err.status = res.status
    err.body = data
    throw err
  }
  return data
}
