import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import * as kycApi from '../../services/kycApi.js'
import * as transactionApi from '../../services/transactionApi.js'
import { toast } from '../../lib/toast.js'

const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'CNY']
const CORRIDORS = [
  { value: 'EU-UK', label: 'Union européenne → Royaume-Uni' },
  { value: 'EU-US', label: 'Union européenne → États-Unis' },
  { value: 'EU-CH', label: 'Union européenne → Suisse' },
  { value: 'EU-CA', label: 'Union européenne → Canada' },
  { value: 'OTHER', label: 'Autre corridor' },
]

async function fetchConvertedAmount(amount, from, to) {
  if (from === to) return amount
  const url = new URL('https://api.frankfurter.app/latest')
  url.searchParams.set('amount', String(amount))
  url.searchParams.set('from', from)
  url.searchParams.set('to', to)
  const res = await fetch(url.toString())
  if (!res.ok) return null
  const data = await res.json()
  return typeof data.rates?.[to] === 'number' ? data.rates[to] : null
}

export default function Transfer() {
  const navigate = useNavigate()
  const [kyc, setKyc] = useState(null)
  const [kycLoading, setKycLoading] = useState(true)
  const [kycError, setKycError] = useState('')
  const [kycRetryNonce, setKycRetryNonce] = useState(0)
  const [amount, setAmount] = useState('100')
  const [currencyFrom, setCurrencyFrom] = useState('EUR')
  const [currencyTo, setCurrencyTo] = useState('USD')
  const [beneficiary, setBeneficiary] = useState('')
  const [bankName, setBankName] = useState('')
  const [bankIban, setBankIban] = useState('')
  const [bankBic, setBankBic] = useState('')
  const [bankAccountNumber, setBankAccountNumber] = useState('')
  const [corridor, setCorridor] = useState('EU-UK')
  const [reference, setReference] = useState('')
  const [estimate, setEstimate] = useState(null)
  const [estimateLoading, setEstimateLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    setKycLoading(true)
    setKycError('')
    kycApi
      .fetchKyc()
      .then((d) => {
        if (!cancelled) setKyc(d)
      })
      .catch((e) => {
        if (!cancelled) {
          const msg = e?.message || 'Impossible de charger le KYC.'
          toast.error(msg)
          setKycError(msg)
        }
      })
      .finally(() => {
        if (!cancelled) setKycLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [kycRetryNonce])

  useEffect(() => {
    const t = window.setTimeout(() => {
      const n = parseFloat(String(amount).replace(',', '.'))
      if (!Number.isFinite(n) || n <= 0) {
        setEstimate(null)
        setEstimateLoading(false)
        return
      }
      setEstimateLoading(true)
      fetchConvertedAmount(n, currencyFrom, currencyTo)
        .then(setEstimate)
        .catch(() => setEstimate(null))
        .finally(() => setEstimateLoading(false))
    }, 350)
    return () => window.clearTimeout(t)
  }, [amount, currencyFrom, currencyTo])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!kyc || kyc.status !== 'approved') {
      return
    }
    const n = parseFloat(String(amount).replace(',', '.'))
    if (!Number.isFinite(n) || n <= 0 || !beneficiary.trim()) return

    setSubmitting(true)
    try {
      const body = {
        amount: n,
        currencyFrom,
        currencyTo,
        beneficiary: beneficiary.trim(),
        corridor,
      }
      if (estimate != null) body.amountTo = estimate
      const ref = reference.trim()
      if (ref) body.reference = ref
      const beneficiaryBank = {}
      if (bankName.trim()) beneficiaryBank.bankName = bankName.trim()
      if (bankIban.trim()) beneficiaryBank.iban = bankIban.trim()
      if (bankBic.trim()) beneficiaryBank.bic = bankBic.trim()
      if (bankAccountNumber.trim())
        beneficiaryBank.accountNumber = bankAccountNumber.trim()
      if (Object.keys(beneficiaryBank).length > 0)
        body.beneficiaryBank = beneficiaryBank
      await transactionApi.createTransaction(body)
      toast.success('Transfert enregistré.')
      navigate('/dashboard/transactions')
    } catch (err) {
      toast.error(err?.message || 'Transfert impossible.')
    } finally {
      setSubmitting(false)
    }
  }

  const kycOk = kyc?.status === 'approved'
  const formattedEst =
    estimate != null && currencyTo
      ? new Intl.NumberFormat('fr-FR', {
          style: 'currency',
          currency: currencyTo,
        }).format(estimate)
      : null

  if (kycLoading) {
    return (
      <div className="dash-page">
        <p className="dash-page-sub">Chargement…</p>
      </div>
    )
  }

  if (kycError) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">Nouveau transfert</h1>
        <div className="dash-alert dash-alert--warn">
          <p style={{ margin: 0 }}>
            {kycError}{' '}
            <button
              type="button"
              className="dash-btn dash-btn-secondary"
              style={{ marginLeft: '0.5rem' }}
              onClick={() => {
                setKycError('')
                setKycRetryNonce((n) => n + 1)
              }}
            >
              Réessayer
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">Nouveau transfert</h1>
      <p className="dash-page-sub">
        Renseignez le montant, les devises et le bénéficiaire. Le taux affiché est
        indicatif (Frankfurter / BCE).
      </p>

      {!kycOk && (
        <div className="dash-alert dash-alert--warn">
          <p>
            <strong>Transferts indisponibles.</strong> Votre identité doit être
            vérifiée (statut : {kyc?.status || '—'}).{' '}
            <Link to="/dashboard/kyc">Compléter le KYC</Link>
          </p>
        </div>
      )}

      <div className="dash-card">
        <form className="dash-form" onSubmit={(e) => void handleSubmit(e)}>
          <label htmlFor="tr-amount">Montant envoyé</label>
          <input
            id="tr-amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            required
            disabled={!kycOk}
          />

          <div
            style={{
              display: 'grid',
              gap: '1rem',
              gridTemplateColumns: '1fr 1fr',
            }}
          >
            <div>
              <label htmlFor="tr-from">Devise source</label>
              <select
                id="tr-from"
                value={currencyFrom}
                onChange={(e) => setCurrencyFrom(e.target.value)}
                disabled={!kycOk}
              >
                {CURRENCIES.filter((c) => c !== currencyTo).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tr-to">Devise cible</label>
              <select
                id="tr-to"
                value={currencyTo}
                onChange={(e) => setCurrencyTo(e.target.value)}
                disabled={!kycOk}
              >
                {CURRENCIES.filter((c) => c !== currencyFrom).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p style={{ margin: '-0.5rem 0 1rem', fontSize: '0.875rem', color: 'var(--text)' }}>
            {estimateLoading && 'Estimation en cours…'}
            {!estimateLoading && formattedEst && (
              <>
                Équivalent indicatif : <strong>{formattedEst}</strong>
              </>
            )}
            {!estimateLoading && !formattedEst && amount && (
              <span style={{ color: '#b91c1c' }}>Estimation indisponible.</span>
            )}
          </p>

          <label htmlFor="tr-corridor">Corridor</label>
          <select
            id="tr-corridor"
            value={corridor}
            onChange={(e) => setCorridor(e.target.value)}
            disabled={!kycOk}
          >
            {CORRIDORS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <label htmlFor="tr-ben">Bénéficiaire (nom complet)</label>
          <input
            id="tr-ben"
            value={beneficiary}
            onChange={(e) => setBeneficiary(e.target.value)}
            placeholder="Ex. Marie Dupont"
            required
            disabled={!kycOk}
          />

          <fieldset
            disabled={!kycOk}
            style={{
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: '1rem 1rem 0',
              margin: '0 0 1rem',
            }}
          >
            <legend
              style={{
                fontSize: '0.875rem',
                fontWeight: 700,
                color: 'var(--text-strong)',
                padding: '0 0.35rem',
              }}
            >
              Coordonnées bancaires du bénéficiaire (optionnel)
            </legend>
            <p
              style={{
                margin: '0 0 1rem',
                fontSize: '0.8125rem',
                color: 'var(--text)',
                lineHeight: 1.5,
              }}
            >
              Renseignez l’IBAN et le BIC pour un virement SEPA, ou un numéro de compte
              selon le corridor.
            </p>
            <label htmlFor="tr-bank-name">Nom de la banque</label>
            <input
              id="tr-bank-name"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Ex. Banque postale"
              autoComplete="off"
              disabled={!kycOk}
            />
            <label htmlFor="tr-iban">IBAN</label>
            <input
              id="tr-iban"
              value={bankIban}
              onChange={(e) => setBankIban(e.target.value)}
              placeholder="FR76 …"
              autoComplete="off"
              spellCheck={false}
              disabled={!kycOk}
            />
            <label htmlFor="tr-bic">BIC / SWIFT</label>
            <input
              id="tr-bic"
              value={bankBic}
              onChange={(e) => setBankBic(e.target.value)}
              placeholder="Ex. BNPAFRPP"
              autoComplete="off"
              spellCheck={false}
              disabled={!kycOk}
            />
            <label htmlFor="tr-account">Numéro de compte (si pas d’IBAN)</label>
            <input
              id="tr-account"
              value={bankAccountNumber}
              onChange={(e) => setBankAccountNumber(e.target.value)}
              placeholder="Optionnel"
              autoComplete="off"
              disabled={!kycOk}
            />
          </fieldset>

          <label htmlFor="tr-ref">Référence (optionnel)</label>
          <input
            id="tr-ref"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Facture, loyer…"
            disabled={!kycOk}
          />

          <button type="submit" className="dash-btn" disabled={!kycOk || submitting}>
            {submitting ? 'Envoi…' : 'Confirmer le transfert'}
          </button>
        </form>
      </div>
    </div>
  )
}
