<template>
  <div class="io-grid">
    <div class="io-panel">
      <div class="panel-label">
        <span>{{ inputLabel }}</span>
        <slot name="input-actions" />
      </div>
      <textarea
        class="code-area"
        :value="modelValue"
        :placeholder="inputPlaceholder"
        @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />
    </div>
    <div class="io-panel">
      <div class="panel-label">
        <span>{{ outputLabel }}</span>
        <CopyButton v-if="output" :text="output" />
      </div>
      <div class="code-display">
        <pre>{{ output }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import CopyButton from './CopyButton.vue'

withDefaults(
  defineProps<{
    modelValue: string
    output: string
    inputLabel?: string
    outputLabel?: string
    inputPlaceholder?: string
  }>(),
  {
    inputLabel: '输入',
    outputLabel: '输出',
    inputPlaceholder: '请输入内容…',
  }
)

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<style scoped>
.io-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  align-items: start;
}
.panel-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-tertiary);
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.code-area {
  width: 100%;
  min-height: 220px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-primary);
  resize: vertical;
  outline: none;
  transition: border-color var(--transition-fast);
  white-space: pre-wrap;
  word-break: break-all;
}
.code-area:focus {
  border-color: var(--accent);
}
.code-area::placeholder {
  color: var(--text-tertiary);
}
.code-display {
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
  overflow: auto;
  min-height: 220px;
}
.code-display pre {
  white-space: pre-wrap;
  word-break: break-all;
  margin: 0;
}

@media (max-width: 860px) {
  .io-grid {
    grid-template-columns: 1fr;
  }
}
</style>
