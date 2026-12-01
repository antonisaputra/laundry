import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function applyThemeToDom(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

function getSystemDefaultTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: getSystemDefaultTheme(),

      setTheme: (nextTheme) => {
        applyThemeToDom(nextTheme);
        set({ theme: nextTheme });
      },

      toggleTheme: () => {
        const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
        applyThemeToDom(nextTheme);
        set({ theme: nextTheme });
      },
    }),
    {
      name: 'laundrypro-theme',
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          applyThemeToDom(state.theme);
        }
      },
    }
  )
);
