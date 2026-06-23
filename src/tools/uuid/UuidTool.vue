<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">UUID 生成器</h1>
      <p class="tool-desc">批量生成 UUID，支持多版本与格式选项</p>
    </div>

    <div class="gen-grid">
      <!-- 左侧配置面板 -->
      <div class="card config-panel">
        <div class="config-row">
          <label>版本</label>
          <select v-model="version" class="select">
            <option value="v4">v4（随机）</option>
          </select>
        </div>

        <div class="config-row">
          <label>数量（1 - 100）</label>
          <input
            v-model.number="count"
            type="number"
            min="1"
            max="100"
            class="input"
          />
        </div>

        <div class="config-row">
          <label>格式选项</label>
          <label class="checkbox-row">
            <input v-model="uppercase" type="checkbox" />
            <span>大写</span>
          </label>
          <label class="checkbox-row">
            <input v-model="removeHyphens" type="checkbox" />
            <span>移除连字符</span>
          </label>
          <label class="checkbox-row">
            <input v-model="addBraces" type="checkbox" />
            <span>添加大括号</span>
          </label>
        </div>

        <button class="btn btn-primary" style="width: 100%" @click="generate">生成</button>
      </div>

      <!-- 右侧结果列表 -->
      <div class="card result-list">
        <div class="result-toolbar">
          <span class="result-count">{{ results.length }} 个结果</span>
          <CopyButton :text="allText" label="全部复制" />
        </div>

        <div v-for="(item, index) in results" :key="index" class="result-item">
          <span class="uuid-text">{{ item }}</span>
          <CopyButton :text="item" class="item-copy" />
        </div>

        <p v-if="results.length === 0" class="empty-hint">点击「生成」创建 UUID</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import CopyButton from '@/components/common/CopyButton.vue'

const version = ref<'v4'>('v4')
const count = ref(5)
const uppercase = ref(false)
const removeHyphens = ref(false)
const addBraces = ref(false)

const results = ref<string[]>([])

function formatUuid(raw: string): string {
  let value = raw
  if (removeHyphens.value) value = value.replace(/-/g, '')
  if (uppercase.value) value = value.toUpperCase()
  if (addBraces.value) value = `{${value}}`
  return value
}

function generate() {
  const n = Math.min(100, Math.max(1, Math.floor(count.value || 1)))
  count.value = n
  const list: string[] = []
  for (let i = 0; i < n; i++) {
    list.push(formatUuid(crypto.randomUUID()))
  }
  results.value = list
}

const allText = computed(() => results.value.join('\n'))

onMounted(() => {
  generate()
})
</script>

<style scoped>
.gen-grid {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 16px;
  align-items: start;
}
.config-panel {
  padding: 18px;
}
.config-row {
  margin-bottom: 16px;
}
.config-row label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 7px;
}
.result-list {
  padding: 12px;
  min-height: 280px;
}
.result-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  font-family: var(--font-mono);
  font-size: 13px;
  border-radius: var(--radius-sm);
  transition: background var(--transition-fast);
}
.result-item:hover {
  background: var(--bg-hover);
}
.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
  padding: 4px 0;
  cursor: pointer;
}
.checkbox-row input {
  accent-color: var(--accent);
}

/* 局部辅助样式 */
.select,
.input {
  width: 100%;
  padding: 7px 10px;
  font-size: 13px;
  color: var(--text-primary);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  transition: border-color var(--transition-fast);
}
.select:focus,
.input:focus {
  outline: none;
  border-color: var(--accent);
}
.result-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 12px 12px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 8px;
}
.result-count {
  font-size: 13px;
  color: var(--text-secondary);
}
.uuid-text {
  user-select: text;
  word-break: break-all;
}
.item-copy {
  opacity: 0;
  transition: opacity var(--transition-fast);
}
.result-item:hover .item-copy {
  opacity: 1;
}
.empty-hint {
  padding: 32px 12px;
  text-align: center;
  font-size: 13px;
  color: var(--text-secondary);
}
</style>
