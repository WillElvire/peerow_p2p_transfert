import { useMemo, useState, useEffect, useCallback } from 'react'
import { AuthContext } from './auth-context.js'
import { getToken, setToken } from '../services/apiClient.js'
import * as authApi from '../services/authApi.js'

const USER_KEY = 'peerow_user'

function persistUser(u) {
  if (u) localStorage.setItem(USER_KEY, JSON.stringify(u))
  else localStorage.removeItem(USER_KEY)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    const token = getToken()
    if (!token) {
      persistUser(null)
      if (!cancelled) {
        setUser(null)
        setAuthReady(true)
      }
      return () => {
        cancelled = true
      }
    }

    authApi
      .fetchMe()
      .then((data) => {
        if (cancelled || !data?.user) return
        setUser(data.user)
        persistUser(data.user)
      })
      .catch(() => {
        if (cancelled) return
        setToken(null)
        persistUser(null)
        setUser(null)
      })
      .finally(() => {
        if (!cancelled) setAuthReady(true)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    persistUser(null)
    setUser(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await authApi.loginRequest(email.trim(), password)
    if (!data?.user) throw new Error('Réponse serveur invalide')
    setUser(data.user)
    persistUser(data.user)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      authReady,
      login,
      logout,
    }),
    [user, authReady, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
