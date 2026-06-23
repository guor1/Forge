<script setup lang="ts">
import { computed, ref } from 'vue'
import CopyButton from '@/components/common/CopyButton.vue'
import JsonNode from './JsonNode.vue'

type IndentMode = '2' | '4' | 'tab'

const DEFAULT_JSON = `{
  "name": "JSON 格式化",
  "version": "1.0.0",
  "enabled": true,
  "count": 42,
  "tags": ["json", "format", "tools"],
  "meta": {
    "author": "tools",
    "license": null
  }
}`

const input = ref<string>(DEFAULT_JSON)
const indentMode = ref<IndentMode>('2')

const indentValue = computed<string | number>(() => {
  if (indentMode.value === 'tab') return '\t'
  return Number(indentMode.value)
})

interface ParseResult {
  ok: boolean
  value?: unknown
  error?: string
}

const parsed = computed<ParseResult>(() => {
  const text = input.value.trim()
  if (text === '') return { ok: false, error: '输入为空' }
  try {
    return { ok: true, value: JSON.parse(text) }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) }
  }
})

const isValid = computed(() => parsed.value.ok)
const lineCount = computed(() => (input.value === '' ? 0 : input.value.split('\n').length))
const charCount = computed(() => input.value.length)

const outputText = computed<string>(() => {
  if (!parsed.value.ok) return ''
  try {
    return JSON.stringify(parsed.value.value, null, indentValue.value)
  } catch {
    return ''
  }
})

function format() {
  if (!parsed.value.ok) return
  input.value = JSON.stringify(parsed.value.value, null, indentValue.value)
}

function minify() {
  if (!parsed.value.ok) return
  input.value = JSON.stringify(parsed.value.value)
}

function clearAll() {
  input.value = ''
}

// ---- Tree View ----
// Track collapsed paths
const collapsed = ref<Set<string>>(new Set())

function togglePath(path: string) {
  if (collapsed.value.has(path)) {
    collapsed.value.delete(path)
  } else {
    collapsed.value.add(path)
  }
  // Force reactivity
  collapsed.value = new Set(collapsed.value)
}

function collapseAll() {
  const paths: string[] = []
  function walk(val: unknown, path: string) {
    if (val && typeof val === 'object') {
      paths.push(path)
      if (Array.isArray(val)) {
        val.forEach((v, i) => walk(v, `${path}[${i}]`))
      } else {
        Object.keys(val as object).forEach((k) => walk((val as Record<string, unknown>)[k], `${path}.${k}`))
      }
    }
  }
  if (parsed.value.ok) walk(parsed.value.value, '$')
  collapsed.value = new Set(paths)
}

function expandAll() {
  collapsed.value = new Set()
}
</script>

<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">JSON 格式化</h1>
      <p class="tool-desc">美化、压缩、校验 JSON，支持展开和折叠</p>
    </div>

    <div class="toolbar">
      <button class="btn btn-primary" :disabled="!isValid" @click="format">格式化</button>
      <button class="btn btn-ghost" :disabled="!isValid" @click="minify">压缩</button>
      <button class="btn btn-ghost" @click="clearAll">清空</button>

      <div class="segmented" role="group" aria-label="缩进">
        <button :class="{ active: indentMode === '2' }" @click="indentMode = '2'">2 空格</button>
        <button :class="{ active: indentMode === '4' }" @click="indentMode = '4'">4 空格</button>
        <button :class="{ active: indentMode === 'tab' }" @click="indentMode = 'tab'">Tab</button>
      </div>

      <div class="toolbar-spacer"></div>

      <button class="btn btn-ghost" :disabled="!isValid" @click="expandAll">全部展开</button>
      <button class="btn btn-ghost" :disabled="!isValid" @click="collapseAll">全部折叠</button>
      <CopyButton :text="outputText" />
    </div>

    <div class="json-grid">
      <textarea
        v-model="input"
        class="json-input"
        spellcheck="false"
        placeholder="在此粘贴或输入 JSON…"
      ></textarea>

      <div class="json-output">
        <template v-if="isValid">
          <JsonNode
            :value="parsed.value"
            path="$"
            :indent="0"
            :indent-size="indentMode === 'tab' ? 2 : Number(indentMode)"
            :collapsed="collapsed"
            :is-last="true"
            @toggle="togglePath"
          />
        </template>
        <pre v-else class="json-output-empty">格式化结果将显示在此处</pre>
      </div>
    </div>

    <div class="stat-bar">
      <span v-if="isValid" class="stat-ok">✓ 有效的 JSON</span>
      <span v-else class="stat-err">{{ parsed.error }}</span>
      <span>行数: {{ lineCount }}</span>
      <span>字符数: {{ charCount }}</span>
    </div>

    <div v-if="!isValid && input.trim() !== ''" class="callout-error">
      {{ parsed.error }}
    </div>
  </div>
</template>

<style scoped>
.json-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  align-items: start;
}

.json-input,
.json-output {
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
  min-height: 360px;
}

.json-input {
  width: 100%;
  resize: vertical;
  outline: none;
  color: var(--text-primary);
}

.json-input:focus {
  border-color: var(--accent);
}

.json-output {
  overflow: auto;
}

.json-output-empty {
  color: var(--text-secondary);
  margin: 0;
}

@media (max-width: 860px) {
  .json-grid {
    grid-template-columns: 1fr;
  }
}
</style>
