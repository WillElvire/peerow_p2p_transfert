import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import * as notificationApi from '../services/notificationApi.js'
import '../styles/dashboard.css'

const nav = [
  { to: '/dashboard', end: true, label: 'Vue d’ensemble', icon: '◆' },
  { to: '/dashboard/transfer', label: 'Nouveau transfert', icon: '→' },
  { to: '/dashboard/transactions', label: 'Transactions', icon: '≡' },
  { to: '/dashboard/kyc', label: 'Vérification d’identité', icon: '✓' },
]

function subscribeMedia(query, onChange) {
  const mq = window.matchMedia(query)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function useMedia(query) {
  return useSyncExternalStore(
    (onChange) => subscribeMedia(query, onChange),
    () => window.matchMedia(query).matches,
    () => false,
  )
}

function IconMenu() {
  return (
    <svg className="dash-toolbar-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

function IconChevronLeft() {
  return (
    <svg className="dash-toolbar-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function IconX() {
  return (
    <svg className="dash-toolbar-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  )
}

function IconBell() {
  return (
    <svg className="dash-toolbar-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7M13.73 21a2 2 0 01-3.46 0" />
    </svg>
  )
}

function IconChevron() {
  return (
    <svg className="dash-toolbar-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

export default function DashboardLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifItems, setNotifItems] = useState([])
  const [notifLoading, setNotifLoading] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const notifRef = useRef(null)
  const profileRef = useRef(null)
  const isMobile = useMedia('(max-width: 880px)')

  const initial =
    (user?.name?.trim()?.[0] || user?.email?.[0] || '?').toUpperCase()

  function toggleSidebar() {
    if (isMobile) {
      setSidebarMobileOpen((o) => !o)
    } else {
      setSidebarCollapsed((c) => !c)
      setSidebarMobileOpen(false)
    }
  }

  function closeMobileSidebar() {
    setSidebarMobileOpen(false)
  }

  useEffect(() => {
    function onDoc(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') {
        setNotifOpen(false)
        setProfileOpen(false)
        setSidebarMobileOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!notifOpen) return undefined
    let cancelled = false
    setNotifLoading(true)
    notificationApi
      .listNotifications(25)
      .then((d) => {
        if (!cancelled) setNotifItems(Array.isArray(d?.items) ? d.items : [])
      })
      .catch(() => {
        if (!cancelled) setNotifItems([])
      })
      .finally(() => {
        if (!cancelled) setNotifLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [notifOpen])

  async function handleMarkAllNotifRead() {
    try {
      await notificationApi.markAllNotificationsRead()
      setNotifItems((prev) => prev.map((n) => ({ ...n, read: true })))
    } catch {
      /* ignore */
    }
  }

  function handleLogout() {
    setProfileOpen(false)
    logout()
    navigate('/', { replace: true })
  }

  const sidebarClass = [
    'dash-sidebar',
    sidebarCollapsed && 'dash-sidebar--collapsed',
    sidebarMobileOpen && 'dash-sidebar--mobile-open',
  ]
    .filter(Boolean)
    .join(' ')

  const sidebarExpandedVisible = isMobile ? sidebarMobileOpen : !sidebarCollapsed
  const menuIcon =
    isMobile && sidebarMobileOpen ? (
      <IconX />
    ) : !isMobile && !sidebarCollapsed ? (
      <IconChevronLeft />
    ) : (
      <IconMenu />
    )
  const menuLabel = sidebarExpandedVisible
    ? isMobile
      ? 'Fermer le menu'
      : 'Réduire le menu'
    : isMobile
      ? 'Ouvrir le menu'
      : 'Agrandir le menu'

  return (
    <div className="dash">
      <div
        className={
          sidebarMobileOpen
            ? 'dash-sidebar-backdrop dash-sidebar-backdrop--visible'
            : 'dash-sidebar-backdrop'
        }
        aria-hidden="true"
        onClick={closeMobileSidebar}
      />

      <aside
        id="dash-sidebar-root"
        className={sidebarClass}
        aria-label="Navigation application"
      >
        <div className="dash-sidebar-top">
          <Link
            to="/dashboard"
            className="dash-brand"
            onClick={closeMobileSidebar}
          >
            <span className="dash-brand-mark">P</span>
            <span className="dash-brand-text">Peerow</span>
          </Link>
        </div>
        <nav id="dash-sidebar-nav" className="dash-nav">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              aria-label={item.label}
              title={sidebarCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                isActive ? 'dash-nav-link dash-nav-link--active' : 'dash-nav-link'
              }
              onClick={closeMobileSidebar}
            >
              <span className="dash-nav-ico" aria-hidden="true">
                {item.icon}
              </span>
              <span className="dash-nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="dash-sidebar-foot">
          <p className="dash-user">{user?.name}</p>
          <p className="dash-user-email">{user?.email}</p>
          <Link
            to="/"
            className="dash-link-ghost"
            onClick={closeMobileSidebar}
          >
            Site public
          </Link>
          <button type="button" className="dash-logout" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </aside>

      <div className="dash-shell">
        <header className="dash-toolbar">
          <button
            type="button"
            className="dash-toolbar-btn dash-toolbar-btn--menu"
            onClick={toggleSidebar}
            aria-expanded={sidebarExpandedVisible}
            aria-controls="dash-sidebar-root"
            aria-label={menuLabel}
            title={menuLabel}
          >
            {menuIcon}
            <span className="dash-toolbar-btn-text">{menuLabel}</span>
          </button>

          <div className="dash-toolbar-spacer" />

          <div className="dash-toolbar-actions">
            <div className="dash-toolbar-dropdown-wrap" ref={notifRef}>
              <button
                type="button"
                className="dash-toolbar-btn dash-toolbar-btn--icon"
                aria-expanded={notifOpen}
                aria-haspopup="true"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((v) => !v)
                  setProfileOpen(false)
                }}
              >
                <IconBell />
              </button>
              {notifOpen && (
                <div
                  className="dash-toolbar-popover dash-toolbar-popover--notif"
                  role="dialog"
                  aria-label="Notifications"
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <p className="dash-toolbar-popover-title" style={{ margin: 0 }}>
                      Notifications
                    </p>
                    {notifItems.some((n) => !n.read) && (
                      <button
                        type="button"
                        className="dash-link-ghost"
                        style={{ fontSize: '0.75rem', padding: 0, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--indigo-700)', fontWeight: 600 }}
                        onClick={() => void handleMarkAllNotifRead()}
                      >
                        Tout lu
                      </button>
                    )}
                  </div>
                  <ul className="dash-notif-list">
                    {notifLoading && (
                      <li className="dash-notif-item dash-notif-item--empty">
                        Chargement…
                      </li>
                    )}
                    {!notifLoading && notifItems.length === 0 && (
                      <li className="dash-notif-item dash-notif-item--empty">
                        Aucune notification pour le moment.
                      </li>
                    )}
                    {!notifLoading &&
                      notifItems.map((n) => (
                        <li
                          key={n.id}
                          className={`dash-notif-item${n.read ? '' : ' dash-notif-item--unread'}`}
                          style={{
                            fontSize: '0.8125rem',
                            padding: '0.5rem 0',
                            borderBottom: '1px solid var(--border, #e2e8f0)',
                          }}
                        >
                          <strong style={{ display: 'block', marginBottom: '0.15rem' }}>
                            {n.title}
                          </strong>
                          {n.body && (
                            <span style={{ color: 'var(--text, #64748b)' }}>{n.body}</span>
                          )}
                          <span
                            style={{
                              display: 'block',
                              marginTop: '0.25rem',
                              fontSize: '0.7rem',
                              color: 'var(--text-muted, #94a3b8)',
                            }}
                          >
                            {new Date(n.createdAt).toLocaleString('fr-FR', {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>

            <div
              className={
                profileOpen
                  ? 'dash-toolbar-dropdown-wrap dash-toolbar-dropdown-wrap--open'
                  : 'dash-toolbar-dropdown-wrap'
              }
              ref={profileRef}
            >
              <button
                type="button"
                className="dash-toolbar-profile"
                aria-expanded={profileOpen}
                aria-haspopup="true"
                aria-label="Menu profil"
                onClick={() => {
                  setProfileOpen((v) => !v)
                  setNotifOpen(false)
                }}
              >
                <span className="dash-toolbar-avatar" aria-hidden="true">
                  {initial}
                </span>
                <span className="dash-toolbar-profile-name">{user?.name || 'Compte'}</span>
                <IconChevron />
              </button>
              {profileOpen && (
                <div
                  className="dash-toolbar-popover dash-toolbar-popover--profile"
                  role="menu"
                >
                  <div className="dash-profile-head">
                    <span className="dash-toolbar-avatar dash-toolbar-avatar--lg" aria-hidden="true">
                      {initial}
                    </span>
                    <div>
                      <p className="dash-profile-name">{user?.name}</p>
                      <p className="dash-profile-email">{user?.email}</p>
                    </div>
                  </div>
                  <div className="dash-profile-menu">
                    <Link
                      to="/dashboard"
                      className="dash-profile-item"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                    >
                      Vue d&apos;ensemble
                    </Link>
                    <Link
                      to="/dashboard/kyc"
                      className="dash-profile-item"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                    >
                      Vérification d&apos;identité
                    </Link>
                    <Link
                      to="/dashboard/transactions"
                      className="dash-profile-item"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                    >
                      Mes transactions
                    </Link>
                    <Link
                      to="/"
                      className="dash-profile-item"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                    >
                      Site public
                    </Link>
                    <hr className="dash-profile-sep" />
                    <button
                      type="button"
                      className="dash-profile-item dash-profile-item--danger"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dash-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
