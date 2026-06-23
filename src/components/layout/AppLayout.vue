<template>
  <div class="app-layout">
    <AppSidebar />
    <div class="app-main">
      <AppHeader />
      <main class="app-content" :class="{ 'app-content--full': isFullWidth }">
        <div class="app-content-inner" :class="{ 'app-content-inner--full': isFullWidth }">
          <router-view v-slot="{ Component }">
            <transition name="slide-up" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'

const route = useRoute()

const FULL_WIDTH_TOOLS = ['markdown']
const isFullWidth = computed(() => FULL_WIDTH_TOOLS.includes(route.meta.toolId as string))
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--bg-primary);
}

.app-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--content-padding);
}

.app-content--full {
  padding: 16px;
}

.app-content-inner {
  max-width: var(--content-max-width);
  margin: 0 auto;
}

.app-content-inner--full {
  max-width: none;
}
</style>
