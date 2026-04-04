import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { toast } from '../lib/toast.js'
import '../styles/auth.css'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, authReady } = useAuth()
  const from = location.state?.from?.pathname || '/dashboard'
  const [loading, setLoading] = useState(false)
  const [emailInput, setEmailInput] = useState(
    () => (typeof location.state?.email === 'string' ? location.state.email : ''),
  )

  async function handleSubmit(e) {
    e.preventDefault()
    const fd = new FormData(e.target)
    const email = emailInput.trim()
    const password = String(fd.get('password') || '')
    if (!email.trim() || !password) {
      toast.error('E-mail et mot de passe requis.')
      return
    }
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Connexion réussie.')
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(err?.message || 'Connexion impossible.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="auth-aside-brand">Peerow</div>
        <div>
          <h2>Bienvenue sur votre espace</h2>
          <p>
            Connectez-vous pour suivre vos paiements transfrontaliers entre
            particuliers et vos échanges de devises, au même endroit.
          </p>
        </div>
        <p className="auth-aside-footer">
          Paiements transfrontaliers · Suivi en temps réel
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

          <h1>Connexion</h1>
          <p className="auth-sub">
            Pas encore de compte ?{' '}
            <Link to="/register">Créer un compte</Link>
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="login-email">E-mail</label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="vous@exemple.com"
                required
                disabled={loading || !authReady}
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="login-password">Mot de passe</label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                required
                disabled={loading || !authReady}
              />
            </div>
            <div className="auth-row-between">
              <label>
                <input type="checkbox" name="remember" />
                Se souvenir de moi
              </label>
              <a href="#mot-de-passe-oublie" className="auth-forgot">
                Mot de passe oublié ?
              </a>
            </div>
            <button type="submit" className="auth-submit" disabled={loading || !authReady}>
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          <div className="auth-divider">ou</div>
          <div className="auth-alt">
            <button type="button" disabled>
              Continuer avec un lien magique
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
