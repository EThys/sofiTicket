import { defineStore } from 'pinia';

type ThemeMode = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
}

const STORAGE_KEY = 'soficom-theme';

function applyDomTheme(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export const useThemeStore = defineStore('theme', {
  state: (): ThemeState => ({
    mode: 'light'
  }),
  actions: {
    initFromSystem() {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      if (saved === 'light' || saved === 'dark') {
        this.mode = saved;
      } else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        this.mode = 'dark';
      } else {
        this.mode = 'light';
      }
      applyDomTheme(this.mode);
    },
    toggle() {
      this.mode = this.mode === 'light' ? 'dark' : 'light';
      window.localStorage.setItem(STORAGE_KEY, this.mode);
      applyDomTheme(this.mode);
    }
  }
});


