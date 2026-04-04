import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import VolumeMergedChart from '../../components/dashboard/VolumeMergedChart.jsx'
import * as kycApi from '../../services/kycApi.js'
import * as transactionApi from '../../services/transactionApi.js'
import { sumByCurrency, mergeVolumeRows } from '../../lib/transactionStats.js'
import { toast } from '../../lib/toast.js'

const ACTIVE = ['pending', 'processing', 'completed']

export default function DashboardHome() {
  const [txs, setTxs] = useState([])
  const [kyc, setKyc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryNonce, setRetryNonce] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    Promise.all([
      transactionApi.listTransactions({ page: 1, limit: 250, status: 'all' }),
      kycApi.fetchKyc(),
    ])
      .then(([txRes, kycRes]) => {
        if (cancelled) return
        setTxs(Array.isArray(txRes?.items) ? txRes.items : [])
        setKyc(kycRes)
      })
      .catch((e) => {
        if (!cancelled) {
          const msg = e?.message || 'Impossible de charger le tableau de bord.'
          toast.error(msg)
          setError(msg)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [retryNonce])

  if (loading) {
    return (
      <div className="dash-page">
        <p className="dash-page-sub">Chargement du tableau de bord…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">Vue d&apos;ensemble</h1>
        <div className="dash-alert dash-alert--warn">
          <p style={{ margin: 0 }}>
            {error}{' '}
            <button
              type="button"
              className="dash-btn dash-btn-secondary"
              style={{ marginLeft: '0.5rem' }}
              onClick={() => {
                setError('')
                setRetryNonce((n) => n + 1)
              }}
            >
              Réessayer
            </button>
          </p>
        </div>
      </div>
    )
  }

  const kycStatus = kyc?.status ?? 'none'
  const completed = txs.filter((t) => t.status === 'completed').length
  const pending = txs.filter((t) =>
    ['pending', 'processing'].includes(t.status),
  ).length

  const txsNonFailed = txs.filter((t) => t.status !== 'failed')
  const txsActive = txs.filter((t) => ACTIVE.includes(t.status))

  const volumeOutgoingActive = sumByCurrency(
    txsActive,
    'currencyFrom',
    'amount',
  )
  const volumeIncomingEst = sumByCurrency(
    txs.filter((t) => t.amountTo != null),
    'currencyTo',
    'amountTo',
  )

  const mergedVolumeData = mergeVolumeRows(
    volumeOutgoingActive,
    volumeIncomingEst,
  )

  const hasAnyVolume = mergedVolumeData.length > 0

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">Vue d&apos;ensemble</h1>
      <p className="dash-page-sub">
        Gérez vos envois transfrontaliers, votre identité vérifiée et l&apos;historique
        des transactions.
      </p>

      {kycStatus === 'none' && (
        <div className="dash-alert dash-alert--warn">
          <p>
            <strong>Vérification d&apos;identité requise.</strong> Pour envoyer des
            fonds, complétez votre KYC sur la page{' '}
            <Link to="/dashboard/kyc">Vérification d&apos;identité</Link>.
          </p>
        </div>
      )}

      {kycStatus === 'pending' && (
        <div className="dash-alert">
          <p>
            <strong>KYC en cours d&apos;examen.</strong> Notre équipe traite votre
            dossier sous 24 à 48 h. Vous pouvez mettre à jour vos pièces sur{' '}
            <Link to="/dashboard/kyc">cette page</Link>.
          </p>
        </div>
      )}

      {kycStatus === 'rejected' && (
        <div className="dash-alert dash-alert--warn">
          <p>
            <strong>Dossier à compléter.</strong> Consultez les instructions sur{' '}
            <Link to="/dashboard/kyc">Vérification d&apos;identité</Link> et soumettez
            à nouveau.
          </p>
        </div>
      )}

      {kycStatus === 'approved' && (
        <div className="dash-alert dash-alert--ok">
          <p>
            <strong>Identité vérifiée.</strong> Vous pouvez effectuer des transferts
            dans les limites de votre profil.
          </p>
        </div>
      )}

      <div className="dash-grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="dash-stat">
          <span className="dash-stat-label">Transactions terminées</span>
          <span className="dash-stat-value">{completed}</span>
        </div>
        <div className="dash-stat">
          <span className="dash-stat-label">En cours</span>
          <span className="dash-stat-value">{pending}</span>
        </div>
      </div>

      <div className="dash-card dash-card--volumes" style={{ marginBottom: '1.5rem' }}>
        <h2 className="dash-card-title">Statistiques de volumes</h2>
        <p className="dash-volume-intro">
          Vue combinée des flux sortants (par devise d&apos;origine) et entrants
          estimés (par devise de réception), à partir de vos transactions enregistrées
          sur le serveur — hors statut « échoué » pour le sortant actif.
        </p>

        {!hasAnyVolume && txsNonFailed.length === 0 && (
          <p className="dash-volume-empty">
            Aucun volume pour le moment.{' '}
            <Link to="/dashboard/transfer">Effectuer un transfert</Link>
          </p>
        )}

        {!hasAnyVolume && txsNonFailed.length > 0 && (
          <p className="dash-volume-empty">
            Les montants apparaîtront ici une fois vos transferts enregistrés avec
            une devise source ou une estimation de réception.
          </p>
        )}

        <VolumeMergedChart data={mergedVolumeData} />
      </div>

      <div className="dash-card">
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem', color: 'var(--text-strong)' }}>
          Actions rapides
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link to="/dashboard/transfer" className="dash-btn">
            Nouveau transfert
          </Link>
          <Link to="/dashboard/transactions" className="dash-btn dash-btn-secondary">
            Voir les transactions
          </Link>
          <Link to="/dashboard/kyc" className="dash-btn dash-btn-secondary">
            KYC / identité
          </Link>
        </div>
      </div>

      {txs.length > 0 && (
        <div className="dash-card">
          <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem', color: 'var(--text-strong)' }}>
            Derniers mouvements
          </h2>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Bénéficiaire</th>
                  <th>Montant</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {txs.slice(0, 5).map((t) => (
                  <tr key={t.id}>
                    <td>
                      {new Date(t.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td>{t.beneficiary}</td>
                    <td>
                      {t.amount} {t.currencyFrom} → {t.currencyTo}
                    </td>
                    <td>
                      <span className={`dash-badge dash-badge--${t.status}`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ margin: '0.75rem 0 0', fontSize: '0.875rem' }}>
            <Link to="/dashboard/transactions" style={{ color: 'var(--indigo-700)', fontWeight: 600 }}>
              Tout voir →
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}
