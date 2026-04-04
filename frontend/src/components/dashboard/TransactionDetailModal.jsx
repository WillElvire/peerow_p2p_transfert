import { useEffect, useId } from 'react'

const STATUS_LABEL = {
  pending: 'En attente',
  processing: 'En traitement',
  completed: 'Terminé',
  failed: 'Échoué',
}

const CORRIDOR_LABEL = {
  'EU-UK': 'Union européenne → Royaume-Uni',
  'EU-US': 'Union européenne → États-Unis',
  'EU-CH': 'Union européenne → Suisse',
  'EU-CA': 'Union européenne → Canada',
  OTHER: 'Autre corridor',
}

function formatMoney(value, currency) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatIbanDisplay(iban) {
  if (!iban || typeof iban !== 'string') return '—'
  const compact = iban.replace(/\s/g, '')
  return compact.replace(/(.{4})/g, '$1 ').trim()
}

/** @param {{ transaction: object | null, onClose: () => void }} props */
export default function TransactionDetailModal({ transaction, onClose }) {
  const titleId = useId()

  useEffect(() => {
    if (!transaction) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [transaction, onClose])

  if (!transaction) return null

  const created = new Date(transaction.createdAt)
  const corridor =
    CORRIDOR_LABEL[transaction.corridor] ?? transaction.corridor
  const statusText =
    STATUS_LABEL[transaction.status] ?? transaction.status
  const bank = transaction.beneficiaryBank
  const hasBank =
    bank &&
    typeof bank === 'object' &&
    (bank.bankName ||
      bank.iban ||
      bank.bic ||
      bank.accountNumber)

  return (
    <div
      className="dash-modal-overlay"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="dash-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dash-modal-head">
          <h2 id={titleId} className="dash-modal-title">
            Détail de la transaction
          </h2>
          <button
            type="button"
            className="dash-modal-close"
            onClick={onClose}
            aria-label="Fermer"
          >
            ×
          </button>
        </div>

        <div className="dash-modal-body">
          <dl className="dash-modal-dl">
            <dt>Identifiant</dt>
            <dd>
              <code className="dash-modal-code">{transaction.id}</code>
            </dd>

            <dt>Date et heure</dt>
            <dd>
              {created.toLocaleString('fr-FR', {
                dateStyle: 'long',
                timeStyle: 'short',
              })}
            </dd>

            <dt>Statut</dt>
            <dd>
              <span className={`dash-badge dash-badge--${transaction.status}`}>
                {statusText}
              </span>
            </dd>

            <dt>Montant envoyé</dt>
            <dd>
              {formatMoney(transaction.amount, transaction.currencyFrom)}
            </dd>

            <dt>Montant reçu (estim.)</dt>
            <dd>
              {transaction.amountTo != null
                ? formatMoney(transaction.amountTo, transaction.currencyTo)
                : '—'}
            </dd>

            <dt>Devises</dt>
            <dd>
              {transaction.currencyFrom} → {transaction.currencyTo}
            </dd>

            <dt>Bénéficiaire</dt>
            <dd>{transaction.beneficiary}</dd>

            <dt>Corridor</dt>
            <dd>{corridor}</dd>

            <dt>Référence</dt>
            <dd>
              {transaction.reference && transaction.reference.trim() !== ''
                ? transaction.reference
                : '—'}
            </dd>

            {hasBank && (
              <>
                <dt className="dash-modal-dl-section">Banque (bénéficiaire)</dt>
                <dd className="dash-modal-dl-section-dd">
                  <dl className="dash-modal-dl dash-modal-dl--nested">
                    {bank.bankName ? (
                      <>
                        <dt>Établissement</dt>
                        <dd>{bank.bankName}</dd>
                      </>
                    ) : null}
                    {bank.iban ? (
                      <>
                        <dt>IBAN</dt>
                        <dd>
                          <code className="dash-modal-code">
                            {formatIbanDisplay(bank.iban)}
                          </code>
                        </dd>
                      </>
                    ) : null}
                    {bank.bic ? (
                      <>
                        <dt>BIC / SWIFT</dt>
                        <dd>
                          <code className="dash-modal-code">{bank.bic}</code>
                        </dd>
                      </>
                    ) : null}
                    {bank.accountNumber ? (
                      <>
                        <dt>N° de compte</dt>
                        <dd>
                          <code className="dash-modal-code">
                            {bank.accountNumber}
                          </code>
                        </dd>
                      </>
                    ) : null}
                  </dl>
                </dd>
              </>
            )}
          </dl>
        </div>

        <div className="dash-modal-foot">
          <button type="button" className="dash-btn" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  )
}
