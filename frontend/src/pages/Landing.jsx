import { Link } from 'react-router-dom'
import CurrencyCalculator from '../components/CurrencyCalculator.jsx'
import { useAuth } from '../context/useAuth.js'
import '../styles/landing.css'

export default function Landing() {
  const { isAuthenticated, user } = useAuth()

  return (
    <div className="landing">
      <header className="landing-header">
        <Link to="/" className="landing-logo">
          <span className="landing-logo-mark" aria-hidden="true">
            P
          </span>
          Peerow
        </Link>
        <nav className="landing-nav" aria-label="Principal">
          <a href="#fonctionnement" className="landing-nav-anchor">
            Fonctionnement
          </a>
          <a href="#frais" className="landing-nav-anchor">
            Frais
          </a>
          <a href="#faq" className="landing-nav-anchor">
            FAQ
          </a>
          {isAuthenticated ? (
            <>
            
              <Link to="/dashboard" className="btn-primary-sm">
                Mon compte
              </Link>
             
            </>
          ) : (
            <>
              <Link to="/login" className="link-ghost">
                Connexion
              </Link>
              <Link to="/register" className="btn-primary-sm">
                S&apos;inscrire
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="landing-hero">
        <div className="landing-hero-copy">
          <span className="landing-badge">Paiements transfrontaliers P2P</span>
          <h1>
            Des envois d&apos;un pays à l&apos;autre,{' '}
            <span>en pair à pair, sans friction</span>
          </h1>
          <p className="lead">
            Peerow facilite les paiements transfrontaliers entre particuliers :
            change transparent, suivi du transfert et moins d&apos;intermédiaires
            inutiles.
          </p>
          <div className="landing-cta-row">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn-primary">
                  Accéder à mon compte
                </Link>
                <Link to="/dashboard/transfer" className="btn-outline">
                  Nouveau transfert
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary">
                  Créer un compte
                </Link>
                <Link to="/login" className="btn-outline">
                  J&apos;ai déjà un compte
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="landing-hero-visual" aria-hidden="true">
          <div className="landing-card-stack">
            <div className="landing-card-float">
              <div className="landing-card-top">
                <span className="landing-pill">En cours</span>
              </div>
              <div>
                <div className="landing-amount">€ 240,00</div>
                <p className="landing-card-meta">
                  Vers Marie D. · UE → Royaume-Uni · Instantané
                </p>
                <div className="landing-progress">
                  <div className="landing-progress-bar" />
                </div>
              </div>
            </div>
            <div className="landing-card-float" />
            <div className="landing-card-float" />
          </div>
        </div>
      </main>

      <section className="landing-stats" aria-label="Indicateurs">
        <div className="landing-stats-inner">
          <div className="landing-stat">
            <span className="landing-stat-value">40+</span>
            <span className="landing-stat-label">
              corridors couverts (indicatif)
            </span>
          </div>
          <div className="landing-stat">
            <span className="landing-stat-value">&lt; 2 min</span>
            <span className="landing-stat-label">
              pour lancer un envoi depuis l&apos;app
            </span>
          </div>
          <div className="landing-stat">
            <span className="landing-stat-value">24/7</span>
            <span className="landing-stat-label">
              suivi et notifications sur vos transferts
            </span>
          </div>
        </div>
      </section>

      <section
        className="landing-calculator"
        aria-labelledby="calculator-title"
      >
        <div className="landing-calculator-inner">
          <p className="landing-calculator-kicker" id="calculator-title">
            Avant d&apos;envoyer
          </p>
          <CurrencyCalculator />
        </div>
      </section>

      <section className="landing-features" aria-labelledby="features-title">
        <h2 id="features-title">Pourquoi Peerow</h2>
        <p className="landing-section-intro">
          Une couche simple au-dessus des rails bancaires et des partenaires
          locaux : vous gardez la relation avec votre bénéficiaire, nous
          structurons le parcours et la transparence du change.
        </p>
        <div className="landing-feature-grid">
          <article className="landing-feature">
            <div className="landing-feature-icon" aria-hidden="true">
              ⇄
            </div>
            <h3>Pair à pair</h3>
            <p>
              Transferts directs entre particuliers, avec un parcours clair à
              chaque étape, même à l&apos;international.
            </p>
          </article>
          <article className="landing-feature">
            <div className="landing-feature-icon" aria-hidden="true">
              ✓
            </div>
            <h3>Sécurisé</h3>
            <p>
              Chiffrement et vérifications pour protéger vos transferts et votre
              identité.
            </p>
          </article>
          <article className="landing-feature">
            <div className="landing-feature-icon" aria-hidden="true">
              💱
            </div>
            <h3>Devises &amp; corridors</h3>
            <p>
              Visualisez l&apos;équivalent en devise cible avant d&apos;envoyer ;
              des notifications suivent votre transfert jusqu&apos;à réception.
            </p>
          </article>
        </div>
      </section>

      <section
        className="landing-steps"
        id="fonctionnement"
        aria-labelledby="steps-title"
      >
        <div className="landing-section-head">
          <h2 id="steps-title">Comment ça marche</h2>
          <p className="landing-section-intro">
            Quatre étapes pour envoyer de l&apos;argent à l&apos;étranger, sans
            vous perdre entre les écrans.
          </p>
        </div>
        <ol className="landing-step-list">
          <li className="landing-step">
            <span className="landing-step-num">1</span>
            <div>
              <h3>Créez votre profil</h3>
              <p>
                Inscription, vérification d&apos;identité et préférences de
                devise — une seule fois.
              </p>
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-num">2</span>
            <div>
              <h3>Choisissez le corridor</h3>
              <p>
                Pays d&apos;origine, pays de réception, montant : le taux affiché
                est celui appliqué avant validation.
              </p>
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-num">3</span>
            <div>
              <h3>Validez le bénéficiaire</h3>
              <p>
                IBAN, mobile money ou autre moyen local selon le pays : vous
                confirmez les coordonnées en toute transparence.
              </p>
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-num">4</span>
            <div>
              <h3>Suivez jusqu&apos;à réception</h3>
              <p>
                Statuts en temps réel, preuve de dépôt et historique exportable
                pour votre comptabilité.
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section
        className="landing-corridors"
        aria-labelledby="corridors-title"
      >
        <div className="landing-section-head">
          <h2 id="corridors-title">Où envoyer</h2>
          <p className="landing-section-intro">
            Des couloirs réguliers entre grandes zones monétaires — la liste
            s&apos;étend au fil des intégrations partenaires.
          </p>
        </div>
        <ul className="landing-corridor-grid">
          {[
            { flag: '🇪🇺', name: 'Zone euro', note: 'SEPA & voisins' },
            { flag: '🇬🇧', name: 'Royaume-Uni', note: 'GBP' },
            { flag: '🇺🇸', name: 'États-Unis', note: 'USD' },
            { flag: '🇨🇭', name: 'Suisse', note: 'CHF' },
            { flag: '🇨🇦', name: 'Canada', note: 'CAD' },
            { flag: '🇨🇳', name: 'Chine (parties)', note: 'CNY' },
          ].map((c) => (
            <li key={c.name} className="landing-corridor-card">
              <span className="landing-corridor-flag" aria-hidden="true">
                {c.flag}
              </span>
              <span className="landing-corridor-name">{c.name}</span>
              <span className="landing-corridor-note">{c.note}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="landing-pricing" id="frais" aria-labelledby="frais-title">
        <div className="landing-pricing-inner">
          <div className="landing-pricing-copy">
            <h2 id="frais-title">Frais transparents</h2>
            <p>
              Pas de petite ligne en bas de reçu : avant chaque envoi, vous voyez
              le montant source, le change, nos frais et le montant crédité chez
              le bénéficiaire.
            </p>
            <ul className="landing-pricing-list">
              <li>
                <strong>Frais Peerow</strong> — pourcentage ou forfait selon le
                corridor, affiché avant validation.
              </li>
              <li>
                <strong>Marge de change</strong> — incluse dans le taux montré ;
                comparée aux références publiques du marché.
              </li>
              <li>
                <strong>Frais tiers</strong> — banque émettrice ou réseau local
                le cas échéant, listés explicitement.
              </li>
            </ul>
          </div>
          <div className="landing-pricing-card" aria-hidden="true">
            <p className="landing-pricing-card-label">Exemple indicatif</p>
            <p className="landing-pricing-card-amount">1,2 % + 0,90 €</p>
            <p className="landing-pricing-card-hint">
              sur un corridor Europe → Royaume-Uni pour un envoi familial
              standard (illustration).
            </p>
          </div>
        </div>
      </section>

      <section className="landing-faq" id="faq" aria-labelledby="faq-title">
        <div className="landing-section-head">
          <h2 id="faq-title">Questions fréquentes</h2>
          <p className="landing-section-intro">
            Les réponses ci-dessous sont générales ; les conditions définitives
            figurent dans vos contrats au moment de l&apos;inscription.
          </p>
        </div>
        <div className="landing-faq-list">
          <details className="landing-faq-item">
            <summary>Peerow remplace-t-il ma banque ?</summary>
            <p>
              Non. Peerow orchestre le transfert et la transparence du change ;
              les fonds transitent par des partenaires agréés. Vous conservez
              votre compte bancaire habituel.
            </p>
          </details>
          <details className="landing-faq-item">
            <summary>Combien de temps prend un transfert ?</summary>
            <p>
              Selon le corridor et le moyen de paiement, de quelques minutes à
              un jour ouvré. Le délai estimé est indiqué avant validation.
            </p>
          </details>
          <details className="landing-faq-item">
            <summary>Le taux du calculateur est-il garanti ?</summary>
            <p>
              Le calculateur sur cette page utilise des taux indicatifs (API
              publique). Le taux contractuel est figé au moment où vous
              confirmez l&apos;envoi dans l&apos;application.
            </p>
          </details>
          <details className="landing-faq-item">
            <summary>Quelles pièces pour la vérification d&apos;identité ?</summary>
            <p>
              En général une pièce d&apos;identité officielle et un justificatif
              de domicile récent ; la liste exacte dépend de votre pays de
              résidence.
            </p>
          </details>
          <details className="landing-faq-item">
            <summary>Puis-je annuler un envoi ?</summary>
            <p>
              Tant que le statut est &quot;en attente de traitement&quot;, une
              annulation peut être proposée. Après compensation chez le
              partenaire, les règles de remboursement s&apos;appliquent.
            </p>
          </details>
        </div>
      </section>

      <section className="landing-cta-band" aria-labelledby="cta-band-title">
        <div className="landing-cta-band-inner">
          {isAuthenticated ? (
            <>
              <h2 id="cta-band-title">Bonjour{user?.name ? `, ${user.name}` : ''}</h2>
              <p>
                Retrouvez vos transferts, votre KYC et vos transactions depuis
                votre espace personnel.
              </p>
              <div className="landing-cta-row landing-cta-row--center">
                <Link
                  to="/dashboard"
                  className="btn-primary btn-primary--on-dark"
                >
                  Ouvrir mon compte
                </Link>
                <Link
                  to="/dashboard/transactions"
                  className="btn-outline btn-outline--on-dark"
                >
                  Mes transactions
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2 id="cta-band-title">Prêt à envoyer à l&apos;étranger ?</h2>
              <p>
                Ouvrez un compte en quelques minutes et testez le parcours avec un
                montant modéré.
              </p>
              <div className="landing-cta-row landing-cta-row--center">
                <Link
                  to="/register"
                  className="btn-primary btn-primary--on-dark"
                >
                  Créer un compte gratuitement
                </Link>
                <Link
                  to="/login"
                  className="btn-outline btn-outline--on-dark"
                >
                  J&apos;ai déjà un compte
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer-grid">
          <div className="landing-footer-brand">
            <span className="landing-footer-logo">Peerow</span>
            <p>
              Paiements transfrontaliers entre particuliers — clairs, suivis,
              pensés pour la confiance.
            </p>
          </div>
          <div>
            <h3 className="landing-footer-heading">Produit</h3>
            <ul className="landing-footer-links">
              {isAuthenticated && (
                <li>
                  <Link to="/dashboard">Mon compte</Link>
                </li>
              )}
              <li>
                <a href="#fonctionnement">Fonctionnement</a>
              </li>
              <li>
                <a href="#frais">Frais</a>
              </li>
              <li>
                <a href="#faq">FAQ</a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="landing-footer-heading">Légal</h3>
            <ul className="landing-footer-links">
              <li>
                <a href="#cgu">Conditions d&apos;utilisation</a>
              </li>
              <li>
                <a href="#confidentialite">Confidentialité</a>
              </li>
              <li>
                <a href="#cookies">Cookies</a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="landing-footer-heading">Contact</h3>
            <ul className="landing-footer-links">
              <li>
                <a href="mailto:support@peerow.app">support@peerow.app</a>
              </li>
              <li>
                <a href="#aide">Centre d&apos;aide</a>
              </li>
            </ul>
          </div>
        </div>
        <p className="landing-footer-copy">
          © {new Date().getFullYear()}{' '}
          <strong>Peerow</strong> — Paiements transfrontaliers entre pairs.
        </p>
      </footer>
    </div>
  )
}
