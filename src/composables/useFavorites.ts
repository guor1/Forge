import { ref, onMounted } from 'vue'
import { storageGet, storageSet } from './useStorage'

const favorites = ref<string[]>([])
let loaded = false

export function useFavorites() {
  const load = async () => {
    if (loaded) return
    const stored = await storageGet<string[]>('devkit-favorites', [])
    favorites.value = Array.isArray(stored) ? stored : []
    loaded = true
  }

  const isFavorite = (id: string) => favorites.value.includes(id)

  const toggleFavorite = async (id: string) => {
    await load()
    if (isFavorite(id)) {
      favorites.value = favorites.value.filter((f) => f !== id)
    } else {
      favorites.value = [...favorites.value, id]
    }
    await storageSet('devkit-favorites', favorites.value)
  }

  onMounted(load)

  return { favorites, isFavorite, toggleFavorite, load }
}
