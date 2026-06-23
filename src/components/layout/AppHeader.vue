<template>
  <header class="header">
    <div class="breadcrumb">
      <span>{{ categoryLabel }}</span>
      <span class="sep">/</span>
      <span class="current">{{ toolName }}</span>
    </div>
    <div class="actions">
      <button v-if="currentTool" class="icon-btn" :class="{ active: isFav }" title="收藏" @click="onToggleFav">
        <svg viewBox="0 0 24 24" :fill="isFav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
          <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      </button>
      <button class="icon-btn" title="切换主题" @click="toggleTheme">
        <svg v-if="theme === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5" />
          <path
            d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
          />
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useToolRegistry } from '@/composables/useToolRegistry'
import { useTheme } from '@/composables/useTheme'
import { useFavorites } from '@/composables/useFavorites'
import { categoryLabels } from '@/types/tool'

const route = useRoute()
const { getToolById } = useToolRegistry()
const { theme, toggleTheme } = useTheme()
const { isFavorite, toggleFavorite } = useFavorites()

const currentTool = computed(() => {
  const id = route.meta.toolId as string | undefined
  return id ? getToolById(id) : undefined
})
const toolName = computed(() => currentTool.value?.name ?? 'Forge')
const categoryLabel = computed(() =>
  currentTool.value ? categoryLabels[currentTool.value.category] : '工具箱'
)
const isFav = computed(() => (currentTool.value ? isFavorite(currentTool.value.id) : false))

const onToggleFav = () => {
  if (currentTool.value) toggleFavorite(currentTool.value.id)
}
</script>

<style scoped>
.header {
  height: var(--header-height);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  flex-shrink: 0;
}
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}
.breadcrumb .sep {
  color: var(--text-tertiary);
}
.breadcrumb .current {
  color: var(--text-primary);
  font-weight: 500;
}
.actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.icon-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}
.icon-btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
  border-color: var(--border);
}
.icon-btn.active {
  color: var(--warning);
}
.icon-btn svg {
  width: 16px;
  height: 16px;
}
</style>
