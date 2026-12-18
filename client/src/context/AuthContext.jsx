import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getCurrentUser, login as loginRequest, register as registerRequest } from '../services/authService'
import { TOKEN_STORAGE_KEY } from '../services/api'

const AuthContext = createContext(null)

function getErrorMessage(error) {
  return error.response?.data?.message || 'Unable to connect. Please try again.'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  const saveSession = useCallback((session) => {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, session.token)
    setUser(session.user)
    setAuthError('')
    return session.user
  }, [])

  const login = useCallback(async (credentials) => {
    setAuthError('')
    try {
      return saveSession(await loginRequest(credentials))
    } catch (error) {
      setAuthError(getErrorMessage(error))
      throw error
    }
  }, [saveSession])

  const register = useCallback(async (details) => {
    setAuthError('')
    try {
      return saveSession(await registerRequest(details))
    } catch (error) {
      setAuthError(getErrorMessage(error))
      throw error
    }
  }, [saveSession])

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    setUser(null)
    setAuthError('')
  }, [])

  useEffect(() => {
    let active = true
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY)

    if (!token) {
      setIsLoading(false)
      return () => {
        active = false
      }
    }

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 401) {
          window.localStorage.removeItem(TOKEN_STORAGE_KEY)
        } else {
          setAuthError(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    authError,
    login,
    register,
    logout,
  }), [user, isLoading, authError, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
