import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import * as transactionApi from '../../services/transactionApi.js'
import { toast } from '../../lib/toast.js'
import TransactionDetailModal from '../../components/dashboard/TransactionDetailModal.jsx'

const STATUS_LABEL = {
  pending: 'En attente',
  processing: 'En traitement',
  completed: 'Terminé',
  failed: 'Échoué',
}

const PAGE_SIZE = 10

export default function Transactions() {
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryNonce, setRetryNonce] = useState(0)
  const [detailTx, setDetailTx] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    transactionApi
      .listTransactions({
        page,
        limit: PAGE_SIZE,
        status: filter,
      })
      .then((d) => {
        if (cancelled) return
        const tp = Math.max(1, typeof d?.totalPages === 'number' ? d.totalPages : 1)
        setItems(Array.isArray(d?.items) ? d.items : [])
        setTotal(typeof d?.total === 'number' ? d.total : 0)
        setTotalPages(tp)
        setPage((p) => (p > tp ? tp : p))
      })
      .catch((e) => {
        if (!cancelled) {
          const msg = e?.message || 'Impossible de charger les transactions.'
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
  }, [page, filter, retryNonce])

  function changeFilter(f) {
    setFilter(f)
    setPage(1)
  }

  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1
  const end = Math.min(safePage * PAGE_SIZE, total)

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">Transactions</h1>
      <p className="dash-page-sub">
        Historique de vos envois transfrontaliers (données sur le serveur Peerow).
      </p>

      <div style={{ marginBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Filtrer :</span>
        {['all', 'processing', 'completed', 'pending', 'failed'].map((f) => (
          <button
            key={f}
            type="button"
            className={
              filter === f
                ? 'dash-btn'
                : 'dash-btn dash-btn-secondary'
            }
            style={{ padding: '0.4rem 0.85rem', fontSize: '0.8125rem' }}
            onClick={() => changeFilter(f)}
          >
            {f === 'all' ? 'Toutes' : STATUS_LABEL[f] || f}
          </button>
        ))}
        <Link to="/dashboard/transfer" className="dash-btn" style={{ marginLeft: 'auto' }}>
          Nouveau transfert
        </Link>
      </div>

      {error && (
        <div className="dash-alert dash-alert--warn" style={{ marginBottom: '1rem' }}>
          <p style={{ margin: 0 }}>
            {error}{' '}
            <button
              type="button"
              className="dash-btn dash-btn-secondary"
              style={{ marginLeft: '0.5rem', padding: '0.25rem 0.65rem', fontSize: '0.8125rem' }}
              onClick={() => {
                setError('')
                setRetryNonce((n) => n + 1)
              }}
            >
              Réessayer
            </button>
          </p>
        </div>
      )}

      {loading ? (
        <div className="dash-card">
          <p className="dash-empty">Chargement…</p>
        </div>
      ) : total === 0 ? (
        <div className="dash-card">
          <p className="dash-empty">
            Aucune transaction pour ce filtre.{' '}
            <Link to="/dashboard/transfer" style={{ color: 'var(--indigo-700)', fontWeight: 600 }}>
              Créer un transfert
            </Link>
          </p>
        </div>
      ) : (
        <div className="dash-card dash-card--transactions">
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Bénéficiaire</th>
                  <th>Envoi</th>
                  <th>Reçu (estim.)</th>
                  <th>Corridor</th>
                  <th>Statut</th>
                  <th style={{ width: '1%', whiteSpace: 'nowrap' }}>Détails</th>
                </tr>
              </thead>
              <tbody>
                {items.map((t) => (
                  <tr key={t.id} className="dash-table-row--interactive">
                    <td>
                      {new Date(t.createdAt).toLocaleString('fr-FR', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td>{t.beneficiary}</td>
                    <td>
                      {t.amount} {t.currencyFrom}
                    </td>
                    <td>
                      {t.amountTo != null
                        ? `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(t.amountTo)} ${t.currencyTo}`
                        : '—'}
                    </td>
                    <td>{t.corridor}</td>
                    <td>
                      <span className={`dash-badge dash-badge--${t.status}`}>
                        {STATUS_LABEL[t.status] || t.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="dash-table-btn"
                        onClick={() => setDetailTx(t)}
                      >
                        Voir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <footer className="dash-pagination" aria-label="Pagination des transactions">
            <p className="dash-pagination-info">
              {total === 0
                ? 'Aucun résultat'
                : `Affichage de ${start} à ${end} sur ${total} résultat${total > 1 ? 's' : ''}`}
            </p>
            <div className="dash-pagination-actions">
              <button
                type="button"
                className="dash-pagination-btn"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
                aria-label="Page précédente"
              >
                Précédent
              </button>
              <span className="dash-pagination-current" aria-current="page">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                className="dash-pagination-btn"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
                aria-label="Page suivante"
              >
                Suivant
              </button>
            </div>
          </footer>
        </div>
      )}

      <TransactionDetailModal
        transaction={detailTx}
        onClose={() => setDetailTx(null)}
      />
    </div>
  )
}
