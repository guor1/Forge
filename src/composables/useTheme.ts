import { ref, watch, onMounted } from 'vue'
import { storageGet, storageSet } from './useStorage'

export type Theme = 'dark' | 'light'

const theme = ref<Theme>('dark')

export function useTheme() {
  const applyTheme = (t: Theme) => {
    document.documentElement.setAttribute('data-theme', t)
  }

  const toggleTheme = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  watch(theme, (t) => {
    applyTheme(t)
    storageSet('devkit-theme', t)
  })

  onMounted(async () => {
    const saved = await storageGet<Theme>('devkit-theme', 'dark')
    theme.value = saved
    applyTheme(saved)
  })

  return { theme, toggleTheme }
}
