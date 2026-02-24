import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: null,
  role: 'student',
  onboarded: true,
  loading: true,
  setUser: (user, role = 'student', onboarded = true) => set({ user, role, onboarded, loading: false }),
  setOnboarded: (onboarded) => set({ onboarded }),
  clearUser: () => set({ user: null, role: 'student', onboarded: true, loading: false }),
  setLoading: (loading) => set({ loading }),
}))
