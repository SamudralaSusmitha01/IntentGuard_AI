import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import {
  getCurrentUser,
  loginUser,
  registerUser,
} from '../api/auth'

import { TOKEN_KEY } from '../api/client'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<import('../api/auth').User | null>(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  useEffect(() => {
    async function initializeAuth() {
      const token = sessionStorage.getItem(TOKEN_KEY)

      if (!token) {
        setLoading(false)
        return
      }

      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch {
        sessionStorage.removeItem(TOKEN_KEY)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()
  }, [])

  async function login(email: string, password: string) {
    const response = await loginUser({ email, password })

    sessionStorage.setItem(TOKEN_KEY, response.access_token)

    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
    } catch (error) {
      sessionStorage.removeItem(TOKEN_KEY)
      throw error
    }
  }

  async function register(
    username: string,
    email: string,
    password: string,
  ) {
    await registerUser({ username, email, password })
    await login(email, password)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
