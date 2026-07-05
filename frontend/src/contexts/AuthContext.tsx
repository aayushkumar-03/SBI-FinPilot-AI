import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User } from 'firebase/auth'
import { auth } from '../firebase'

// Demo user for development/demo mode
const DEMO_USER = {
  uid: 'demo-user-123',
  email: 'demo@sbifinpilot.com',
  displayName: 'Aarav Mehta',
  emailVerified: true,
  isAnonymous: false,
  metadata: {},
  providerData: [],
  phoneNumber: null,
  photoURL: null,
  multiFactor: null,
  tenantId: null,
  delete: async () => {},
  getIdToken: async () => 'demo-token',
  getIdTokenResult: async () => ({ token: 'demo-token', claims: {}, signingTime: '', issuedAtTime: '', expirationTime: '' }),
  reload: async () => {},
  toJSON: () => ({}),
} as unknown as User

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  isDemoMode: boolean
  token: string | null
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    let unsubscribe: (() => void) | undefined

    try {
      unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        if (currentUser) {
          try {
            const idToken = await currentUser.getIdToken()
            setToken(idToken)
          } catch (error) {
            console.error('Failed to get Firebase ID token:', error)
            setToken(null)
          }
        } else {
          setToken(null)
        }
        setUser(currentUser)
        setLoading(false)
      })
    } catch (error) {
      console.warn('Firebase auth setup warning (expected in demo mode):', error)
      setLoading(false)
      setIsDemoMode(true)
      setToken('demo-token')
    }

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [])

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (error) {
      // Demo mode fallback - allow any email/password for testing UI
      console.warn('Firebase login attempt - using demo mode:', error)
      setUser(DEMO_USER)
      setIsDemoMode(true)
      setToken('demo-token')
    }
  }

  const register = async (name: string, email: string, password: string) => {
    try {
      await createUserWithEmailAndPassword(auth, email, password)
    } catch (error) {
      // Demo mode fallback - allow any email/password for testing UI
      console.warn('Firebase signup attempt - using demo mode:', error)
      const demoUserWithName = {
        ...DEMO_USER,
        email,
        displayName: name,
      } as User
      setUser(demoUserWithName)
      setIsDemoMode(true)
      setToken('demo-token')
    }
  }

  const logout = async () => {
    try {
      await signOut(auth)
    } catch (error) {
      // Demo mode logout
      console.warn('Firebase logout - using demo mode fallback:', error)
    }
    setUser(null)
    setIsDemoMode(false)
    setToken(null)
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      isDemoMode,
      token,
    }),
    [user, loading, isDemoMode, token],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
