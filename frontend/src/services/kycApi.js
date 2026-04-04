import { apiFetch } from './apiClient.js'

export async function fetchKyc() {
  return apiFetch('/api/kyc')
}

/**
 * @param {Record<string, unknown>} patch
 */
export async function patchKycDraft(patch) {
  return apiFetch('/api/kyc', {
    method: 'PATCH',
    body: patch,
  })
}

/**
 * @param {Record<string, unknown>} body
 */
export async function submitKyc(body) {
  return apiFetch('/api/kyc/submit', {
    method: 'POST',
    body,
  })
}

export async function demoApproveKyc() {
  return apiFetch('/api/kyc/demo-approve', {
    method: 'POST',
    body: {},
  })
}
