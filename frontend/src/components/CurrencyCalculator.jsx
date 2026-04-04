import { useCallback, useEffect, useState } from 'react'
import { toast } from '../lib/toast.js'
import '../styles/currency-calculator.css'

/** Devises prises en charge par l’API Frankfurter (BCE). */
const CURRENCIES = [
  { code: 'EUR', label: 'Euro · EUR' },
  { code: 'USD', label: 'Dollar US · USD' },
  { code: 'GBP', label: 'Livre sterling · GBP' },
  { code: 'CHF', label: 'Franc suisse · CHF' },
  { code: 'CAD', label: 'Dollar canadien · CAD' },
  { code: 'CNY', label: 'Yuan renminbi · CNY' },
]

function parseAmount(raw) {
  const normalized = String(raw).replace(/\s/g, '').replace(',', '.')
  const n = parseFloat(normalized)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export default function CurrencyCalculator() {
  const [amountInput, setAmountInput] = useState('100')
  const [from, setFrom] = useState('EUR')
  const [to, setTo] = useState('USD')
  const [converted, setConverted] = useState(null)
  const [rateDate, setRateDate] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchConversion = useCallback(async () => {
    const amount = parseAmount(amountInput)
    if (amount === null) {
      setConverted(null)
      setRateDate(null)
      return
    }

    if (from === to) {
      setConverted(amount)
      setRateDate(null)
      setLoading(false)
      return
    }

    setLoading(true)

    try {
      const url = new URL('https://api.frankfurter.app/latest')
      url.searchParams.set('amount', String(amount))
      url.searchParams.set('from', from)
      url.searchParams.set('to', to)

      const res = await fetch(url.toString())
      if (!res.ok) throw new Error('Réponse invalide')

      const data = await res.json()
      const rateAmount = data.rates?.[to]
      if (typeof rateAmount !== 'number') throw new Error('Taux manquant')

      setConverted(rateAmount)
      setRateDate(data.date ?? null)
    } catch {
      setConverted(null)
      toast.error(
        'Impossible de récupérer le taux. Vérifiez votre connexion ou réessayez.',
      )
      setRateDate(null)
    } finally {
      setLoading(false)
    }
  }, [amountInput, from, to])

  useEffect(() => {
    if (from === to) {
      const alt = CURRENCIES.find((c) => c.code !== to)?.code
      if (alt) setFrom(alt)
    }
  }, [from, to])

  useEffect(() => {
    const t = window.setTimeout(() => {
      fetchConversion()
    }, 350)
    return () => window.clearTimeout(t)
  }, [fetchConversion])

  function swapCurrencies() {
    setFrom(to)
    setTo(from)
  }

  const amount = parseAmount(amountInput)
  const formattedResult =
    converted != null && to
      ? new Intl.NumberFormat('fr-FR', {
          style: 'currency',
          currency: to,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(converted)
      : null

  const availableFrom = CURRENCIES.filter((c) => c.code !== to)
  const availableTo = CURRENCIES.filter((c) => c.code !== from)

  return (
    <div className="fx-calc">
      <div className="fx-calc-header">
        <h2 id="fx-calc-title">Estimateur de change</h2>
        <p className="fx-calc-lead">
          Indicatif — taux mis à jour (source Frankfurter / BCE). Les cours
          appliqués à vos paiements transfrontaliers peuvent différer.
        </p>
      </div>

      <div className="fx-calc-grid">
        <div className="fx-field">
          <label htmlFor="fx-amount">Montant</label>
          <input
            id="fx-amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            aria-describedby="fx-calc-title"
          />
        </div>

        <div className="fx-pair">
          <div className="fx-field">
            <label htmlFor="fx-from">De</label>
            <select
              id="fx-from"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            >
              {availableFrom.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="fx-swap"
            onClick={swapCurrencies}
            title="Inverser les devises"
            aria-label="Inverser les devises"
          >
            ⇄
          </button>

          <div className="fx-field">
            <label htmlFor="fx-to">Vers</label>
            <select
              id="fx-to"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            >
              {availableTo.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="fx-result" role="status" aria-live="polite">
        {loading && <span className="fx-muted">Calcul en cours…</span>}
        {!loading && amount !== null && formattedResult != null && (
          <>
            <span className="fx-result-label">Équivalent indicatif</span>
            <span className="fx-result-value">{formattedResult}</span>
            {rateDate && (
              <span className="fx-meta">Taux du {rateDate}</span>
            )}
          </>
        )}
        {!loading &&
          amount !== null &&
          from !== to &&
          formattedResult == null && (
            <span className="fx-muted">Taux indisponible.</span>
          )}
        {!loading && amount === null && amountInput.trim() !== '' && (
          <span className="fx-muted">Saisissez un montant valide.</span>
        )}
      </div>
    </div>
  )
}
