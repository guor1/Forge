<template>
  <button class="copy-btn" :class="{ copied }" @click="onClick">
    <svg v-if="copied" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M20 6 9 17l-5-5" />
    </svg>
    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
    <span>{{ copied ? '已复制' : label }}</span>
  </button>
</template>

<script setup lang="ts">
import { useCopy } from '@/composables/useCopy'

const props = withDefaults(defineProps<{ text: string; label?: string }>(), {
  label: '复制',
})

const { copied, copy } = useCopy()
const onClick = () => copy(props.text)
</script>

<style scoped>
.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}
.copy-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-hover);
}
.copy-btn:active {
  transform: scale(0.96);
}
.copy-btn.copied {
  color: var(--success);
  border-color: var(--success);
  background: var(--success-subtle);
}
.copy-btn svg {
  width: 13px;
  height: 13px;
}
</style>
