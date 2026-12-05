import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserResponse } from '@/api/types'

interface AuthState {
  token: string | null
  user: UserResponse | null
  setSession: (token: string, user: UserResponse) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (token, user) => set({ token, user }),
      clearSession: () => set({ token: null, user: null }),
    }),
    {
      name: 'aeris-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
)

export const selectIsAuthenticated = (state: AuthState) => Boolean(state.token)
export const selectUser = (state: AuthState) => state.user
export const selectToken = (state: AuthState) => state.token
