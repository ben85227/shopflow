import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (token: string, user: User) => void
  logout: () => void
  setUser: (user: User) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  user: null,
  isAuthenticated: !!localStorage.getItem('token'),
  isAdmin: localStorage.getItem('shopflow-is-admin') === 'true',

  login: (token, user) => {
    localStorage.setItem('token', token)
    localStorage.setItem('shopflow-is-admin', String(user.isAdmin))
    set({ token, user, isAuthenticated: true, isAdmin: user.isAdmin })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('shopflow-is-admin')
    set({ token: null, user: null, isAuthenticated: false, isAdmin: false })
  },

  setUser: (user) => set({ user, isAdmin: user.isAdmin }),
}))
