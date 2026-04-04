/**
 * Additionne les montants par code devise.
 * @param {Array<{ status?: string, [currencyKey]: string, [amountKey]: number }>} txs
 */
export function sumByCurrency(txs, currencyKey, amountKey, options = {}) {
  const { statuses } = options
  const out = {}
  for (const t of txs) {
    if (statuses && !statuses.includes(t.status)) continue
    const c = t[currencyKey]
    const raw = t[amountKey]
    if (raw == null || typeof raw !== 'number' || !Number.isFinite(raw)) continue
    if (!c) continue
    out[c] = (out[c] || 0) + raw
  }
  return out
}

export function formatMoney(amount, currencyCode) {
  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${amount} ${currencyCode}`
  }
}

/** Tri des devises : ordre connu puis alphabétique. */
const ORDER = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'CNY']

export function sortedCurrencyEntries(map) {
  const keys = Object.keys(map)
  keys.sort((a, b) => {
    const ia = ORDER.indexOf(a)
    const ib = ORDER.indexOf(b)
    if (ia === -1 && ib === -1) return a.localeCompare(b)
    if (ia === -1) return 1
    if (ib === -1) return -1
    return ia - ib
  })
  return keys.map((k) => [k, map[k]])
}

/**
 * Une ligne par devise présente au moins en sortant ou en entrant (pour graphique fusionné).
 * @param {Record<string, number>} outMap montants par devise source
 * @param {Record<string, number>} inMap montants par devise cible
 */
export function mergeVolumeRows(outMap, inMap) {
  const codes = new Set([
    ...Object.keys(outMap || {}),
    ...Object.keys(inMap || {}),
  ])
  const stub = Object.fromEntries([...codes].map((c) => [c, 0]))
  const ordered = sortedCurrencyEntries(stub).map(([c]) => c)
  return ordered
    .map((devise) => ({
      devise,
      sortant: outMap?.[devise] || 0,
      entrant: inMap?.[devise] || 0,
    }))
    .filter((r) => r.sortant > 0 || r.entrant > 0)
}
