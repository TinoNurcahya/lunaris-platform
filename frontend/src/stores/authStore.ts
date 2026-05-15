import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'
import { authApi } from '@/api/auth'
import api from '@/api/axios'

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean

  fetchUser: () => Promise<void>
  setUser: (user: User | null, token?: string) => void
  setToken: (token: string | null) => void
  logout: () => Promise<void>
  initialize: () => void // <-- TAMBAHKAN INI
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true,
      isAuthenticated: false,

      fetchUser: async () => {
        const token = get().token
        if (!token) {
          set({ isLoading: false, user: null, isAuthenticated: false })
          return
        }

        try {
          set({ isLoading: true })
          const { data } = await authApi.me()
          set({
            user: data.user,
            isAuthenticated: !!data.user,
            isLoading: false,
          })
        } catch (error) {
          console.error('Fetch user error:', error)
          // If token invalid, clear it
          set({ user: null, token: null, isAuthenticated: false, isLoading: false })
        }
      },

      setUser: (user, token) => {
        if (token) {
          // Set token ke axios headers
          if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          }
          set({ user, token, isAuthenticated: !!user })
        } else {
          set({ user, isAuthenticated: !!user })
        }
      },

      setToken: (token) => {
        // Set token ke axios headers
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
          delete api.defaults.headers.common['Authorization']
        }
        set({ token })
      },

      logout: async () => {
        try {
          await authApi.logout()
        } catch (error) {
          console.error('Logout error:', error)
        } finally {
          // Hapus token dari axios headers
          delete api.defaults.headers.common['Authorization']
          set({ user: null, token: null, isAuthenticated: false })
        }
      },

      // TAMBAHKAN FUNCTION INI
      initialize: () => {
        const { token, fetchUser } = get()
        
        // Set token ke axios headers jika ada
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          fetchUser()
        } else {
          set({ isLoading: false })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      }),
    }
  )
)