/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, type ReactNode } from 'react'
import { loginRequest } from '../api/auth'
import { clearAuthSession, readAuthSession, saveAuthSession } from '../lib/storage'
import type { AuthSession } from '../types'

interface LoginInput {
  username: string
  password: string
  rememberUser: boolean
}

interface AuthContextValue {
  isAuthenticated: boolean
  isLoading: boolean
  session: AuthSession | null
  login: (input: LoginInput) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readAuthSession())
  const [isLoading, setIsLoading] = useState(false)

  async function login({ username, password, rememberUser }: LoginInput) {
    setIsLoading(true)
    try {
      const nextSession = await loginRequest({ username, password })
      saveAuthSession(nextSession, rememberUser)
      setSession(nextSession)
    } finally {
      setIsLoading(false)
    }
  }

  function logout() {
    clearAuthSession()
    setSession(null)
  }

  const value: AuthContextValue = {
    isAuthenticated: session !== null,
    isLoading,
    session,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
