"use client"

import type React from "react"
import { createContext, useContext, useEffect, useMemo, useState } from "react"

interface AuthUser {
  id: string
  name: string
  email: string
}

interface StoredUser extends AuthUser {
  password: string
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  signup: (name: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const USERS_KEY = "culinova-users"
const CURRENT_USER_KEY = "culinova-current-user"

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? (JSON.parse(raw) as StoredUser[]) : []
  } catch {
    return []
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function saveCurrentUser(user: AuthUser | null) {
  if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  else localStorage.removeItem(CURRENT_USER_KEY)
}

function readCurrentUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const existing = readCurrentUser()
    setUser(existing)
    setLoading(false)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    signup: async (name: string, email: string, password: string) => {
      const emailKey = normalizeEmail(email)
      const users = readUsers()
      if (users.some((u) => u.email === emailKey)) {
        throw new Error("An account with this email already exists.")
      }
      const newUser: StoredUser = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: emailKey,
        password: password, // Warning: demo-only storage
      }
      const updated = [...users, newUser]
      writeUsers(updated)
      const publicUser: AuthUser = { id: newUser.id, name: newUser.name, email: newUser.email }
      saveCurrentUser(publicUser)
      setUser(publicUser)
    },
    login: async (email: string, password: string) => {
      const emailKey = normalizeEmail(email)
      const users = readUsers()
      const found = users.find((u) => u.email === emailKey && u.password === password)
      if (!found) {
        throw new Error("Invalid email or password.")
      }
      const publicUser: AuthUser = { id: found.id, name: found.name, email: found.email }
      saveCurrentUser(publicUser)
      setUser(publicUser)
    },
    logout: () => {
      saveCurrentUser(null)
      setUser(null)
    },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}

export type { AuthUser }


