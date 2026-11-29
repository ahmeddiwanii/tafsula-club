import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { api } from "./api"
import { clearToken, getToken, setToken } from "./session"

export type AppUser = {
  id: string
  email: string
  name: string
  role: string
  organizationId: string | null
  avatarId?: number
  memberStatus?: string
  organization?: { id: string; name: string } | null
}

type AuthValue = {
  ready: boolean
  user: AppUser | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<AppUser | null>(null)

  const refresh = async () => {
    const token = await getToken()
    if (!token) {
      setUser(null)
      return
    }
    try {
      const data = await api<{ user: AppUser }>("/api/auth/mobile/me")
      setUser(data.user)
    } catch {
      await clearToken()
      setUser(null)
    }
  }

  useEffect(() => {
    refresh().finally(() => setReady(true))
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      ready,
      user,
      refresh,
      login: async (email, password) => {
        const data = await api<{ token: string; user: AppUser }>("/api/auth/mobile/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        })
        await setToken(data.token)
        setUser(data.user)
      },
      register: async (name, email, password) => {
        await api("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password }),
        })
        const data = await api<{ token: string; user: AppUser }>("/api/auth/mobile/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        })
        await setToken(data.token)
        setUser(data.user)
      },
      logout: async () => {
        await clearToken()
        setUser(null)
      },
    }),
    [ready, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
