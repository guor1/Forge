<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="sidebar-logo">
        <svg viewBox="0 0 24 24">
          <path
            d="M4 6 L20 6 L20 9 L15 9 L15 13 L18 14 L18 17 L6 17 L6 14 L9 13 L9 9 L4 9 Z"
          />
        </svg>
      </div>
      <span class="sidebar-title">Forge</span>
    </div>

    <div class="sidebar-search">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input ref="searchRef" v-model="query" type="text" placeholder="搜索工具..." />
      <span class="search-hint">⌘K</span>
    </div>

    <nav class="sidebar-nav">
      <!-- 搜索结果模式 -->
      <div v-if="query.trim()" class="sidebar-section">
        <div class="sidebar-section-title">搜索结果</div>
        <RouterLink
          v-for="tool in searchResults"
          :key="tool.id"
          :to="`/tool/${tool.id}`"
          class="sidebar-item"
          active-class="active"
        >
          <svg class="item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path :d="tool.icon" />
          </svg>
          <span>{{ tool.name }}</span>
        </RouterLink>
        <div v-if="!searchResults.length" class="sidebar-empty">无匹配工具</div>
      </div>

      <!-- 正常分类模式 -->
      <template v-else>
        <div v-if="favoriteTools.length" class="sidebar-section">
          <div class="sidebar-section-title">★ 收藏</div>
          <RouterLink
            v-for="tool in favoriteTools"
            :key="tool.id"
            :to="`/tool/${tool.id}`"
            class="sidebar-item"
            active-class="active"
          >
            <svg class="item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path :d="tool.icon" />
            </svg>
            <span>{{ tool.name }}</span>
          </RouterLink>
        </div>

        <div v-for="group in groups" :key="group.category" class="sidebar-section">
          <div class="sidebar-section-title">{{ group.label }}</div>
          <RouterLink
            v-for="tool in group.tools"
            :key="tool.id"
            :to="`/tool/${tool.id}`"
            class="sidebar-item"
            active-class="active"
          >
            <svg class="item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path :d="tool.icon" />
            </svg>
            <span>{{ tool.name }}</span>
          </RouterLink>
        </div>
      </template>
    </nav>

    <div class="sidebar-footer">
      <span>Forge v1.0</span>
      <div class="footer-right">
        <span>{{ allTools.length }} 工具</span>
        <a
          class="github-link"
          href="https://github.com/guor1/Forge"
          target="_blank"
          rel="noopener noreferrer"
          title="在 GitHub 查看"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 1.27a11 11 0 0 0-3.48 21.46c.55.09.73-.24.73-.53v-1.85c-3.03.66-3.67-1.45-3.67-1.45-.5-1.27-1.21-1.61-1.21-1.61-.99-.68.07-.66.07-.66 1.1.08 1.67 1.13 1.67 1.13.97 1.66 2.55 1.18 3.17.9.1-.71.38-1.18.68-1.45-2.42-.27-4.96-1.21-4.96-5.38 0-1.19.42-2.16 1.12-2.92-.11-.28-.49-1.39.11-2.89 0 0 .92-.29 3 1.12a10.4 10.4 0 0 1 5.46 0c2.08-1.41 3-1.12 3-1.12.6 1.5.22 2.61.11 2.89.7.76 1.12 1.73 1.12 2.92 0 4.18-2.54 5.1-4.97 5.37.39.34.74 1 .74 2.02v3c0 .29.18.63.74.52A11 11 0 0 0 12 1.27z"/>
          </svg>
        </a>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useToolRegistry } from '@/composables/useToolRegistry'
import { useFavorites } from '@/composables/useFavorites'

const { allTools, groupedTools, searchTools } = useToolRegistry()
const { favorites } = useFavorites()

const query = ref('')
const searchRef = ref<HTMLInputElement>()

const groups = computed(() => groupedTools())
const searchResults = computed(() => searchTools(query.value))
const favoriteTools = computed(() =>
  favorites.value.map((id) => allTools.find((t) => t.id === id)).filter(Boolean) as typeof allTools
)

const onKeydown = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchRef.value?.focus()
  }
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-width);
  height: 100vh;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-header {
  padding: 16px 16px 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.sidebar-logo {
  width: 28px;
  height: 28px;
  background: var(--accent);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
}
.sidebar-logo svg {
  width: 16px;
  height: 16px;
  fill: #fff;
}

.sidebar-title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.sidebar-search {
  margin: 0 12px 12px;
  position: relative;
}
.sidebar-search input {
  width: 100%;
  padding: 8px 12px 8px 32px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-primary);
  font-size: 13px;
  outline: none;
  transition: border-color var(--transition-fast), background var(--transition-fast);
}
.sidebar-search input::placeholder {
  color: var(--text-tertiary);
}
.sidebar-search input:focus {
  border-color: var(--accent);
  background: var(--bg-hover);
}
.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 14px;
  height: 14px;
  color: var(--text-tertiary);
}
.search-hint {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 11px;
  color: var(--text-tertiary);
  background: var(--bg-primary);
  padding: 2px 5px;
  border-radius: 4px;
  border: 1px solid var(--border);
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px;
}

.sidebar-section {
  margin-bottom: 16px;
}
.sidebar-section-title {
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-tertiary);
  padding: 8px 12px 6px;
}

.sidebar-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 12px;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 13px;
  transition: background var(--transition-fast), color var(--transition-fast);
}
.sidebar-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}
.sidebar-item.active {
  background: var(--accent-subtle);
  color: var(--accent-text);
}
.sidebar-item.active .item-icon {
  color: var(--accent-text);
}
.item-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--text-tertiary);
  transition: color var(--transition-fast);
}
.sidebar-item:hover .item-icon {
  color: var(--text-secondary);
}

.sidebar-empty {
  padding: 8px 12px;
  font-size: 13px;
  color: var(--text-tertiary);
}

.sidebar-footer {
  padding: 12px 16px;
  border-top: 1px solid var(--border);
  font-size: 11px;
  color: var(--text-tertiary);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.footer-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.github-link {
  color: var(--text-tertiary);
  transition: color var(--transition-fast);
  display: flex;
}
.github-link:hover {
  color: var(--text-primary);
}
.github-link svg {
  width: 16px;
  height: 16px;
}
</style>
