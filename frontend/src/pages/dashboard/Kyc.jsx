import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import * as kycApi from '../../services/kycApi.js'
import { toast } from '../../lib/toast.js'

export default function Kyc() {
  const [kyc, setKyc] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [loadRetryNonce, setLoadRetryNonce] = useState(0)
  const [step, setStep] = useState(1)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [country, setCountry] = useState('FR')
  const [documentType, setDocumentType] = useState('id')
  const [fileName, setFileName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const hydrated = useRef(false)

  useEffect(() => {
    let cancelled = false
    setLoadError('')
    kycApi
      .fetchKyc()
      .then((d) => {
        if (cancelled || !d) return
        setKyc(d)
        if (!hydrated.current) {
          hydrated.current = true
          setFirstName(d.firstName || '')
          setLastName(d.lastName || '')
          setBirthDate(d.birthDate || '')
          setCountry(d.country || 'FR')
          setDocumentType(d.documentType || 'id')
          setFileName(d.documentFileName || '')
          if (d.status === 'pending' && d.submittedAt) setStep(3)
        }
      })
      .catch((e) => {
        if (!cancelled) {
          const msg = e?.message || 'Impossible de charger le KYC.'
          toast.error(msg)
          setLoadError(msg)
        }
      })
    return () => {
      cancelled = true
    }
  }, [loadRetryNonce])

  async function saveIdentity(e) {
    e.preventDefault()
    try {
      const next = await kycApi.patchKycDraft({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate,
        country,
        documentType,
      })
      setKyc(next)
      setStep(2)
      toast.success('Informations enregistrées. Passez à l’étape justificatif.')
    } catch (err) {
      toast.error(err?.message || "Erreur à l'enregistrement.")
    }
  }

  async function saveDocument(e) {
    e.preventDefault()
    if (!fileName) return
    setSubmitting(true)
    try {
      const next = await kycApi.submitKyc({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate,
        country,
        documentType,
        documentFileName: fileName,
      })
      setKyc(next)
      setStep(3)
      toast.success('Dossier transmis. Examen en cours (démo).')
    } catch (err) {
      toast.error(err?.message || 'Envoi impossible.')
    } finally {
      setSubmitting(false)
    }
  }

  async function simulateApproval() {
    try {
      const next = await kycApi.demoApproveKyc()
      setKyc(next)
      toast.success('Identité validée (simulation démo). Vous pouvez effectuer des transferts.')
    } catch (err) {
      toast.error(err?.message || 'Action impossible.')
    }
  }

  function restartWizard() {
    setStep(1)
  }

  if (loadError) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">Vérification d&apos;identité</h1>
        <div className="dash-alert dash-alert--warn">
          <p style={{ margin: 0 }}>
            {loadError}{' '}
            <button
              type="button"
              className="dash-btn dash-btn-secondary"
              style={{ marginLeft: '0.5rem' }}
              onClick={() => {
                setLoadError('')
                setLoadRetryNonce((n) => n + 1)
              }}
            >
              Réessayer
            </button>
          </p>
        </div>
      </div>
    )
  }

  if (!kyc) {
    return (
      <div className="dash-page">
        <p className="dash-page-sub">Chargement du dossier KYC…</p>
      </div>
    )
  }

  const data = kyc

  if (data.status === 'approved') {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">Vérification d&apos;identité</h1>
        <p className="dash-page-sub">
          Statut : <strong>validé</strong> — vous pouvez envoyer des fonds.
        </p>

        <div className="dash-alert dash-alert--ok">
          <p>
            <strong>Identité vérifiée.</strong> Accédez aux{' '}
            <Link to="/dashboard/transfer">transferts</Link>.
          </p>
        </div>

        <div className="dash-card">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.05rem' }}>Récapitulatif</h2>
          <ul style={{ margin: 0, paddingLeft: '1.1rem', lineHeight: 1.7, fontSize: '0.9375rem' }}>
            <li>
              <strong>Nom :</strong> {data.firstName} {data.lastName}
            </li>
            <li>
              <strong>Naissance :</strong>{' '}
              {data.birthDate
                ? new Date(data.birthDate).toLocaleDateString('fr-FR')
                : '—'}
            </li>
            <li>
              <strong>Pays :</strong> {data.country}
            </li>
            <li>
              <strong>Pièce :</strong>{' '}
              {data.documentType === 'passport' ? 'Passeport' : 'Carte d&apos;identité'}{' '}
              · {data.documentFileName || '—'}
            </li>
          </ul>
        </div>
      </div>
    )
  }

  if (data.status === 'pending' && step === 3) {
    return (
      <div className="dash-page">
        <h1 className="dash-page-title">Vérification d&apos;identité</h1>
        <p className="dash-page-sub">Dossier transmis — examen en cours (démo).</p>

        <div className="dash-alert">
          <p>
            <strong>En attente de validation.</strong> Sous 24 à 48 h en conditions
            réelles. Ici vous pouvez{' '}
            <button
              type="button"
              onClick={() => void simulateApproval()}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--indigo-700)',
                fontWeight: 700,
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              simuler l&apos;approbation
            </button>{' '}
            ou{' '}
            <button
              type="button"
              onClick={restartWizard}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--indigo-700)',
                fontWeight: 700,
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              mettre à jour le dossier
            </button>
            .
          </p>
        </div>

        <div className="dash-card">
          <p style={{ margin: 0, fontSize: '0.9375rem', lineHeight: 1.6 }}>
            Pièce jointe : <strong>{data.documentFileName}</strong>
            <br />
            Soumis le :{' '}
            {data.submittedAt
              ? new Date(data.submittedAt).toLocaleString('fr-FR')
              : '—'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="dash-page">
      <h1 className="dash-page-title">Vérification d&apos;identité (KYC)</h1>
      <p className="dash-page-sub">
        Conformité pour les paiements transfrontaliers. Les données sont enregistrées sur le serveur ;
        en démo, seul le nom du fichier joint est stocké (pas le fichier).
      </p>

      {data.status === 'pending' && step !== 3 && (
        <div className="dash-alert">
          <p>
            <strong>Dossier en file d&apos;attente.</strong> Vous pouvez corriger vos
            informations ci-dessous.
          </p>
        </div>
      )}

      {data.status === 'rejected' && (
        <div className="dash-alert dash-alert--warn">
          <p>
            <strong>À corriger.</strong> Mettez à jour les champs et une pièce lisible.
          </p>
        </div>
      )}

      <div className="dash-kyc-steps" aria-hidden="true">
        <span
          className={`dash-kyc-step ${step > 1 ? 'dash-kyc-step--done' : ''} ${step === 1 ? 'dash-kyc-step--current' : ''}`}
        >
          1. Identité
        </span>
        <span
          className={`dash-kyc-step ${step > 2 ? 'dash-kyc-step--done' : ''} ${step === 2 ? 'dash-kyc-step--current' : ''}`}
        >
          2. Justificatif
        </span>
      </div>

      {step === 1 && (
        <div className="dash-card">
          <form className="dash-form" onSubmit={(e) => void saveIdentity(e)}>
            <label htmlFor="kyc-fn">Prénom</label>
            <input
              id="kyc-fn"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              autoComplete="given-name"
            />
            <label htmlFor="kyc-ln">Nom</label>
            <input
              id="kyc-ln"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              autoComplete="family-name"
            />
            <label htmlFor="kyc-bd">Date de naissance</label>
            <input
              id="kyc-bd"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              required
            />
            <label htmlFor="kyc-ct">Pays de résidence</label>
            <select
              id="kyc-ct"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            >
              <option value="FR">France</option>
              <option value="BE">Belgique</option>
              <option value="DE">Allemagne</option>
              <option value="CI">Côte d&apos;Ivoire</option>
              <option value="SN">Sénégal</option>
              <option value="OTHER">Autre</option>
            </select>
            <label htmlFor="kyc-dt">Type de pièce</label>
            <select
              id="kyc-dt"
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
            >
              <option value="id">Carte d&apos;identité / titre de séjour</option>
              <option value="passport">Passeport</option>
            </select>
            <button type="submit" className="dash-btn">
              Continuer
            </button>
          </form>
        </div>
      )}

      {step === 2 && (
        <div className="dash-card">
          <form className="dash-form" onSubmit={(e) => void saveDocument(e)}>
            <label htmlFor="kyc-file">Joindre une copie (PDF, JPG, PNG)</label>
            <input
              id="kyc-file"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                const f = e.target.files?.[0]
                setFileName(f ? f.name : '')
              }}
            />
            <p style={{ margin: '0 0 1rem', fontSize: '0.8125rem', color: 'var(--text)' }}>
              Démo : seul le nom du fichier est envoyé au serveur.
            </p>
            <button type="submit" className="dash-btn" disabled={submitting || !fileName}>
              {submitting ? 'Envoi…' : 'Soumettre pour vérification'}
            </button>
            <button
              type="button"
              className="dash-btn dash-btn-secondary"
              style={{ marginLeft: '0.75rem' }}
              onClick={() => setStep(1)}
            >
              Retour
            </button>
          </form>

          <hr style={{ margin: '1.5rem 0', border: 'none', borderTop: '1px solid var(--border)' }} />

          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text)' }}>
            <strong>Démo :</strong>{' '}
            <button
              type="button"
              className="dash-btn dash-btn-secondary"
              onClick={() => void simulateApproval()}
            >
              Approuver sans pièce (court-circuit)
            </button>
          </p>
        </div>
      )}
    </div>
  )
}
