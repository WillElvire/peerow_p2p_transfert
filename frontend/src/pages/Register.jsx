import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import * as authApi from '../services/authApi.js'
import { toast } from '../lib/toast.js'
import '../styles/auth.css'

export default function Register() {
  const navigate = useNavigate()
  const { authReady } = useAuth()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const fd = new FormData(e.target)
    const email = String(fd.get('email') || '')
    const name = String(fd.get('name') || '').trim()
    const password = String(fd.get('password') || '')
    const passwordConfirm = String(fd.get('passwordConfirm') || '')
    if (password !== passwordConfirm) {
      toast.error('Les mots de passe ne correspondent pas.')
      return
    }
    if (password.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    setLoading(true)
    try {
      await authApi.createAccount({
        email,
        password,
        ...(name ? { name } : {}),
      })
      toast.success(
        'Compte créé. Connectez-vous avec votre e-mail et votre mot de passe.',
      )
      navigate('/login', {
        replace: true,
        state: { email: email.trim() },
      })
    } catch (err) {
      toast.error(err?.message || 'Inscription impossible.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="auth-aside-brand">Peerow</div>
        <div>
          <h2>Rejoignez les paiements transfrontaliers P2P</h2>
          <p>
            Créez votre compte pour envoyer et recevoir à l&apos;international en
            pair à pair, avec un historique clair par devise et par corridor.
          </p>
        </div>
        <p className="auth-aside-footer">
          Devises · Corridors · Vous gardez le contrôle
        </p>
      </aside>

      <div className="auth-panel">
        <div className="auth-panel-inner">
          <Link to="/" className="auth-back">
            ← Retour à l&apos;accueil
          </Link>

          <div className="auth-mobile-brand">
            <span className="auth-mobile-mark" aria-hidden="true">
              P
            </span>
            Peerow
          </div>

          <h1>Créer un compte</h1>
          <p className="auth-sub">
            Déjà inscrit ? <Link to="/login">Se connecter</Link>
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="register-name">Nom complet</label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Jean Dupont"
                required
                disabled={loading || !authReady}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="register-email">E-mail</label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="vous@exemple.com"
                required
                disabled={loading || !authReady}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="register-password">Mot de passe</label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="8 caractères minimum"
                minLength={8}
                required
                disabled={loading || !authReady}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="register-password2">
                Confirmer le mot de passe
              </label>
              <input
                id="register-password2"
                name="passwordConfirm"
                type="password"
                autoComplete="new-password"
                placeholder="Répétez le mot de passe"
                minLength={8}
                required
                disabled={loading || !authReady}
              />
            </div>
            <div className="auth-row-between" style={{ width: '100%' }}>
              <label>
                <input type="checkbox" name="terms" required />
                J&apos;accepte les conditions d&apos;utilisation
              </label>
            </div>
            <button type="submit" className="auth-submit" disabled={loading || !authReady}>
              {loading ? 'Inscription…' : 'S&apos;inscrire'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
