import { apiFetch, setToken } from './apiClient.js'

/**
 * @param {string} email
 * @param {string} password
 */
export async function loginRequest(email, password) {
  const data = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuth: true,
  })
  if (data?.token) setToken(data.token)
  return data
}

/**
 * Inscription sans ouvrir de session (le client doit se connecter ensuite).
 * @param {{ email: string, password: string, name?: string }} input
 */
export async function createAccount(input) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: {
      email: input.email,
      password: input.password,
      ...(input.name ? { name: input.name } : {}),
    },
    skipAuth: true,
  })
}

export async function fetchMe() {
  return apiFetch('/api/auth/me')
}

/**
 * @param {string} name
 */
export async function updateProfileName(name) {
  return apiFetch('/api/auth/me', {
    method: 'PATCH',
    body: { name },
  })
}
