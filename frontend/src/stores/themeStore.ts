import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ThemeState {
  isDark: boolean
  toggle: () => void
  setDark: (dark: boolean) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      isDark: true, // Dark mode by default for Lunaris
      toggle: () =>
        set((state) => {
          const newDark = !state.isDark
          document.documentElement.classList.toggle('dark', newDark)
          return { isDark: newDark }
        }),
      setDark: (dark) => {
        document.documentElement.classList.toggle('dark', dark)
        set({ isDark: dark })
      },
    }),
    {
      name: 'lunaris-theme',
      onRehydrateStorage: () => (state) => {
        if (state) {
          document.documentElement.classList.toggle('dark', state.isDark)
        }
      },
    }
  )
)
